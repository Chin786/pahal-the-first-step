/**
 * mediaUpload.ts
 * Offline-first, resumable, chunked media upload engine for PAHAL.
 *
 * Architecture:
 *  - Items enter a FIFO queue stored in Zustand (persisted to AsyncStorage)
 *  - Each item is uploaded in chunks (default 512 KB) for resumability
 *  - Exponential backoff on failure (max 5 retries)
 *  - Network quality detection gates upload speed throttling
 *  - Poor-network mode: compress + reduce chunk size before upload
 *  - Cancelled / paused uploads save progress so they can resume
 */

import * as FileSystem from 'expo-file-system';
import * as ImageManipulator from 'expo-image-manipulator';
import type { MediaUploadItem, NetworkQuality } from '@/types/incident.types';

// ─────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────

export const CHUNK_SIZE_EXCELLENT = 2 * 1024 * 1024;  // 2 MB
export const CHUNK_SIZE_GOOD      = 512 * 1024;        // 512 KB
export const CHUNK_SIZE_POOR      = 128 * 1024;        // 128 KB

export const MAX_RETRIES   = 5;
export const BASE_DELAY_MS = 1000;

export const PHOTO_COMPRESS_QUALITY  = 0.75;
export const PHOTO_MAX_DIMENSION     = 1920;
export const VIDEO_COMPRESS_ENABLED  = false; // expo-video-thumbnails only; FFmpeg needed for re-encode

// ─────────────────────────────────────────────
// Utilities
// ─────────────────────────────────────────────

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

export function chunkSizeForNetwork(quality: NetworkQuality): number {
  switch (quality) {
    case 'excellent': return CHUNK_SIZE_EXCELLENT;
    case 'good':      return CHUNK_SIZE_GOOD;
    case 'poor':      return CHUNK_SIZE_POOR;
    case 'offline':   return 0;
    default:          return CHUNK_SIZE_GOOD;
  }
}

export function backoffDelay(attempt: number): number {
  return Math.min(BASE_DELAY_MS * Math.pow(2, attempt), 30_000);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024)          return `${bytes} B`;
  if (bytes < 1024 * 1024)   return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatUploadSpeed(bytesPerSec: number): string {
  if (bytesPerSec < 1024)        return `${bytesPerSec.toFixed(0)} B/s`;
  if (bytesPerSec < 1024 * 1024) return `${(bytesPerSec / 1024).toFixed(1)} KB/s`;
  return `${(bytesPerSec / (1024 * 1024)).toFixed(1)} MB/s`;
}

export function estimateRemaining(
  totalBytes:     number,
  uploadedBytes:  number,
  bytesPerSec:    number,
): number {
  if (bytesPerSec <= 0) return Infinity;
  return (totalBytes - uploadedBytes) / bytesPerSec;
}

// ─────────────────────────────────────────────
// Compression
// ─────────────────────────────────────────────

export interface CompressResult {
  uri:    string;
  bytes:  number;
  width:  number;
  height: number;
}

export async function compressPhoto(localUri: string): Promise<CompressResult> {
  try {
    const result = await ImageManipulator.manipulateAsync(
      localUri,
      [{ resize: { width: PHOTO_MAX_DIMENSION } }],
      {
        compress: PHOTO_COMPRESS_QUALITY,
        format:   ImageManipulator.SaveFormat.JPEG,
      },
    );
    const info = await FileSystem.getInfoAsync(result.uri, { size: true });
    return {
      uri:    result.uri,
      bytes:  info.exists ? (info as any).size ?? 0 : 0,
      width:  result.width,
      height: result.height,
    };
  } catch {
    // Compression failed — fall back to original
    const info = await FileSystem.getInfoAsync(localUri, { size: true });
    return {
      uri:    localUri,
      bytes:  info.exists ? (info as any).size ?? 0 : 0,
      width:  0,
      height: 0,
    };
  }
}

// ─────────────────────────────────────────────
// Upload Engine
// ─────────────────────────────────────────────

export interface UploadCallbacks {
  onProgress:  (id: string, progress: number, bytesUploaded: number) => void;
  onChunkDone: (id: string, chunk: number, total: number) => void;
  onComplete:  (id: string, remoteId: string, remoteUrl: string) => void;
  onError:     (id: string, error: string, retryCount: number) => void;
  onPaused:    (id: string) => void;
}

export class UploadTask {
  private _cancelled = false;
  private _paused    = false;

  constructor(
    private item:      MediaUploadItem,
    private callbacks: UploadCallbacks,
    private baseUrl:   string,
    private authToken: string,
  ) {}

  pause()  { this._paused    = true; }
  resume() { this._paused    = false; }
  cancel() { this._cancelled = true; }

  async run(): Promise<void> {
    const { id, localUri, type, fileName, mimeType, chunkSize } = this.item;

    // Get file size
    const info = await FileSystem.getInfoAsync(localUri, { size: true });
    if (!info.exists) {
      this.callbacks.onError(id, 'File not found', this.item.retryCount);
      return;
    }
    const totalBytes  = (info as any).size ?? 0;
    const total       = chunkSize > 0 ? Math.ceil(totalBytes / chunkSize) : 1;
    let   uploaded    = this.item.uploadedChunks;
    let   bytesUpd    = uploaded * chunkSize;

    // Initiate upload session (get remote uploadId)
    let uploadId: string;
    try {
      const initResp = await fetch(`${this.baseUrl}/media/upload/init`, {
        method: 'POST',
        headers: {
          'Content-Type':  'application/json',
          'Authorization': `Bearer ${this.authToken}`,
        },
        body: JSON.stringify({ fileName, mimeType, totalBytes, type }),
      });
      if (!initResp.ok) throw new Error(`Init failed: ${initResp.status}`);
      const initData = await initResp.json();
      uploadId       = initData.uploadId;
    } catch (e: any) {
      this.callbacks.onError(id, e.message ?? 'Upload init failed', this.item.retryCount);
      return;
    }

    // Upload chunks
    for (let chunk = uploaded; chunk < total; chunk++) {
      if (this._cancelled) return;
      while (this._paused) {
        this.callbacks.onPaused(id);
        await sleep(500);
        if (this._cancelled) return;
      }

      const start = chunk * chunkSize;
      const end   = Math.min(start + chunkSize, totalBytes);

      try {
        // Read chunk as base64
        const chunkData = await FileSystem.readAsStringAsync(localUri, {
          encoding: FileSystem.EncodingType.Base64,
          position: start,
          length:   end - start,
        });

        const chunkResp = await fetch(`${this.baseUrl}/media/upload/chunk`, {
          method: 'POST',
          headers: {
            'Content-Type':  'application/json',
            'Authorization': `Bearer ${this.authToken}`,
          },
          body: JSON.stringify({ uploadId, chunk, data: chunkData }),
        });
        if (!chunkResp.ok) throw new Error(`Chunk ${chunk} failed: ${chunkResp.status}`);

        bytesUpd += (end - start);
        this.callbacks.onChunkDone(id, chunk + 1, total);
        this.callbacks.onProgress(id, bytesUpd / totalBytes, bytesUpd);
      } catch (e: any) {
        this.callbacks.onError(id, e.message ?? `Chunk ${chunk} error`, this.item.retryCount);
        return;
      }
    }

    // Finalize
    try {
      const finalResp = await fetch(`${this.baseUrl}/media/upload/finalize`, {
        method: 'POST',
        headers: {
          'Content-Type':  'application/json',
          'Authorization': `Bearer ${this.authToken}`,
        },
        body: JSON.stringify({ uploadId }),
      });
      if (!finalResp.ok) throw new Error(`Finalize failed: ${finalResp.status}`);
      const finalData = await finalResp.json();
      this.callbacks.onComplete(id, finalData.mediaId, finalData.url);
    } catch (e: any) {
      this.callbacks.onError(id, e.message ?? 'Finalize failed', this.item.retryCount);
    }
  }
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

// ─────────────────────────────────────────────
// Mock upload (development / offline mode)
// ─────────────────────────────────────────────

export async function mockUpload(
  item:      MediaUploadItem,
  callbacks: Pick<UploadCallbacks, 'onProgress' | 'onComplete' | 'onError'>,
  cancelled: () => boolean,
): Promise<void> {
  const totalBytes = item.originalBytes || 1_000_000;
  let   uploaded   = 0;
  const speed      = 200_000; // 200 KB/s simulated
  const interval   = 200;     // ms

  return new Promise((resolve) => {
    const timer = setInterval(() => {
      if (cancelled()) { clearInterval(timer); resolve(); return; }
      uploaded = Math.min(uploaded + (speed * interval) / 1000, totalBytes);
      callbacks.onProgress(item.id, uploaded / totalBytes, uploaded);
      if (uploaded >= totalBytes) {
        clearInterval(timer);
        callbacks.onComplete(item.id, 'mock_' + uid(), 'https://cdn.pahal.in/mock/' + item.id);
        resolve();
      }
    }, interval);
  });
}
