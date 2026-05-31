import { useCallback, useRef, useEffect } from 'react';
import { useIncidentStore } from '@/store/incident.store';
import { mockUpload, compressPhoto, uid } from '@/utils/mediaUpload';
import type { MediaUploadItem, NetworkQuality } from '@/types/incident.types';

/**
 * useMediaUpload
 * Drives the upload queue — picks queued items, starts uploads, handles retries.
 * Uses mockUpload in dev; swap to UploadTask for production.
 */
export function useMediaUpload() {
  const store       = useIncidentStore();
  const runningRef  = useRef<Set<string>>(new Set());
  const cancelRef   = useRef<Map<string, () => void>>(new Map());
  const MAX_CONCURRENT = 2;

  const processQueue = useCallback(() => {
    const draft = useIncidentStore.getState().draft;
    if (!draft) return;

    const queued = draft.media.filter(
      (m) => m.status === 'queued' && !runningRef.current.has(m.id),
    );

    const slots = MAX_CONCURRENT - runningRef.current.size;
    if (slots <= 0 || queued.length === 0) return;

    queued.slice(0, slots).forEach((item) => {
      startUpload(item);
    });
  }, []);

  const startUpload = useCallback(async (item: MediaUploadItem) => {
    const { updateProgress, completeUpload, failUpload, retryUpload } = useIncidentStore.getState();
    runningRef.current.add(item.id);

    let cancelled = false;
    cancelRef.current.set(item.id, () => { cancelled = true; });

    // Compress photos first
    let uploadItem = item;
    if (item.type === 'photo' && item.status !== 'compressing') {
      useIncidentStore.getState().setMediaStatus(item.id, 'compressing');
      try {
        const compressed = await compressPhoto(item.localUri);
        useIncidentStore.getState().setMediaStatus(item.id, 'uploading', {
          compressedBytes: compressed.bytes,
          width:  compressed.width,
          height: compressed.height,
          localUri: compressed.uri,
        });
        uploadItem = { ...item, localUri: compressed.uri, compressedBytes: compressed.bytes };
      } catch {
        // Fall through with original
        useIncidentStore.getState().setMediaStatus(item.id, 'uploading');
      }
    } else {
      useIncidentStore.getState().setMediaStatus(item.id, 'uploading');
    }

    await mockUpload(
      uploadItem,
      {
        onProgress: (id, progress, bytesUploaded) => {
          updateProgress(id, progress, bytesUploaded);
        },
        onComplete: (id, remoteId, remoteUrl) => {
          completeUpload(id, remoteId, remoteUrl);
          runningRef.current.delete(id);
          cancelRef.current.delete(id);
          processQueue();
        },
        onError: (id, error) => {
          const current = useIncidentStore.getState().draft?.media.find((m) => m.id === id);
          if (current && current.retryCount < current.maxRetries) {
            setTimeout(() => {
              retryUpload(id);
              runningRef.current.delete(id);
              processQueue();
            }, 1000 * Math.pow(2, current.retryCount));
          } else {
            failUpload(id, error);
            runningRef.current.delete(id);
            cancelRef.current.delete(id);
          }
        },
      },
      () => cancelled,
    );
  }, [processQueue]);

  const pauseItem = useCallback((id: string) => {
    const cancel = cancelRef.current.get(id);
    if (cancel) cancel();
    runningRef.current.delete(id);
    useIncidentStore.getState().pauseUpload(id);
  }, []);

  const resumeItem = useCallback((id: string) => {
    useIncidentStore.getState().resumeUpload(id);
    processQueue();
  }, [processQueue]);

  const retryItem = useCallback((id: string) => {
    useIncidentStore.getState().retryUpload(id);
    processQueue();
  }, [processQueue]);

  const cancelItem = useCallback((id: string) => {
    const cancel = cancelRef.current.get(id);
    if (cancel) cancel();
    runningRef.current.delete(id);
    cancelRef.current.delete(id);
    useIncidentStore.getState().cancelUpload(id);
  }, []);

  // Watch for new queued items
  useEffect(() => {
    const unsub = useIncidentStore.subscribe(
      (state) => state.draft?.media.filter((m) => m.status === 'queued').length ?? 0,
      (count) => { if (count > 0) processQueue(); },
    );
    return unsub;
  }, [processQueue]);

  return { processQueue, pauseItem, resumeItem, retryItem, cancelItem };
}
