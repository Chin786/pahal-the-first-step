import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type {
  IncidentDraft, IncidentCategory, MediaUploadItem,
  UploadStatus, UploadQueueStats, NetworkQuality, IncidentRecord,
} from '@/types/incident.types';
import type { EmergencySeverity, GeoCoordinate } from '@/types/emergency.types';
import { uid, chunkSizeForNetwork, CHUNK_SIZE_GOOD, MAX_RETRIES } from '@/utils/mediaUpload';
import { INCIDENT_CATEGORIES } from '@/types/incident.types';

// ─────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────

function makeDraft(category: IncidentCategory): IncidentDraft {
  return {
    id:          uid(),
    status:      'draft',
    category,
    severity:    INCIDENT_CATEGORIES[category].defaultSeverity,
    title:       '',
    description: '',
    mapTagged:   false,
    media:       [],
    isAnonymous: false,
    createdAt:   new Date().toISOString(),
    updatedAt:   new Date().toISOString(),
  };
}

function makeMediaItem(
  draftId:  string,
  type:     MediaUploadItem['type'],
  localUri: string,
  fileName: string,
  mimeType: string,
  bytes:    number,
  network:  NetworkQuality,
): MediaUploadItem {
  const chunkSize  = chunkSizeForNetwork(network);
  const totalChunks = chunkSize > 0 ? Math.ceil(bytes / chunkSize) : 1;
  return {
    id:              uid(),
    incidentDraftId: draftId,
    type,
    localUri,
    fileName,
    mimeType,
    originalBytes:   bytes,
    capturedAt:      new Date().toISOString(),
    status:          'queued',
    progress:        0,
    bytesUploaded:   0,
    retryCount:      0,
    maxRetries:      MAX_RETRIES,
    queuedAt:        new Date().toISOString(),
    chunkSize,
    uploadedChunks:  0,
    totalChunks,
  };
}

// ─────────────────────────────────────────────
// Store shape
// ─────────────────────────────────────────────

interface IncidentStore {
  // Active draft
  draft:          IncidentDraft | null;
  networkQuality: NetworkQuality;

  // Submitted incidents (local cache)
  incidents:      IncidentRecord[];

  // Draft lifecycle
  createDraft:    (category: IncidentCategory) => void;
  updateDraft:    (patch: Partial<Pick<IncidentDraft,
    'title' | 'description' | 'category' | 'severity' | 'isAnonymous' | 'location' | 'address' | 'mapTagged'
  >>) => void;
  discardDraft:   () => void;
  submitDraft:    () => void;

  // Media
  addMedia:         (item: Omit<MediaUploadItem, 'id' | 'incidentDraftId' | 'status' | 'progress' | 'bytesUploaded' | 'retryCount' | 'queuedAt' | 'chunkSize' | 'uploadedChunks' | 'totalChunks'>) => string;
  removeMedia:      (mediaId: string) => void;
  setMediaStatus:   (mediaId: string, status: UploadStatus, extra?: Partial<MediaUploadItem>) => void;
  updateProgress:   (mediaId: string, progress: number, bytesUploaded: number, uploadedChunks?: number) => void;
  completeUpload:   (mediaId: string, remoteId: string, remoteUrl: string) => void;
  failUpload:       (mediaId: string, error: string) => void;
  retryUpload:      (mediaId: string) => void;
  pauseUpload:      (mediaId: string) => void;
  resumeUpload:     (mediaId: string) => void;
  cancelUpload:     (mediaId: string) => void;

  // Network
  setNetworkQuality: (q: NetworkQuality) => void;

  // Queue stats (computed)
  getQueueStats:  () => UploadQueueStats;
}

// ─────────────────────────────────────────────
// Store
// ─────────────────────────────────────────────

export const useIncidentStore = create<IncidentStore>()(
  immer((set, get) => ({
    draft:          null,
    networkQuality: 'good',
    incidents:      [],

    createDraft(category) {
      set((s) => { s.draft = makeDraft(category); });
    },

    updateDraft(patch) {
      set((s) => {
        if (!s.draft) return;
        Object.assign(s.draft, patch);
        s.draft.updatedAt = new Date().toISOString();
      });
    },

    discardDraft() {
      set((s) => { s.draft = null; });
    },

    submitDraft() {
      set((s) => {
        if (!s.draft) return;
        s.draft.status      = 'submitting';
        s.draft.updatedAt   = new Date().toISOString();
      });
      // Actual API submission handled outside store (via hook)
    },

    addMedia(partial) {
      const { draft, networkQuality } = get();
      if (!draft) return '';
      const item = makeMediaItem(
        draft.id,
        partial.type,
        partial.localUri,
        partial.fileName,
        partial.mimeType,
        partial.originalBytes,
        networkQuality,
      );
      // Merge optional fields
      Object.assign(item, {
        thumbnailUri:    partial.thumbnailUri,
        compressedBytes: partial.compressedBytes,
        durationSec:     partial.durationSec,
        width:           partial.width,
        height:          partial.height,
      });
      set((s) => { s.draft!.media.push(item); });
      return item.id;
    },

    removeMedia(mediaId) {
      set((s) => {
        if (!s.draft) return;
        s.draft.media = s.draft.media.filter((m) => m.id !== mediaId);
      });
    },

    setMediaStatus(mediaId, status, extra) {
      set((s) => {
        if (!s.draft) return;
        const m = s.draft.media.find((x) => x.id === mediaId);
        if (!m) return;
        m.status = status;
        if (extra) Object.assign(m, extra);
      });
    },

    updateProgress(mediaId, progress, bytesUploaded, uploadedChunks) {
      set((s) => {
        if (!s.draft) return;
        const m = s.draft.media.find((x) => x.id === mediaId);
        if (!m) return;
        m.status       = 'uploading';
        m.progress     = progress;
        m.bytesUploaded= bytesUploaded;
        if (uploadedChunks !== undefined) m.uploadedChunks = uploadedChunks;
        if (!m.startedAt) m.startedAt = new Date().toISOString();
      });
    },

    completeUpload(mediaId, remoteId, remoteUrl) {
      set((s) => {
        if (!s.draft) return;
        const m = s.draft.media.find((x) => x.id === mediaId);
        if (!m) return;
        m.status      = 'done';
        m.progress    = 1;
        m.remoteId    = remoteId;
        m.remoteUrl   = remoteUrl;
        m.completedAt = new Date().toISOString();
      });
    },

    failUpload(mediaId, error) {
      set((s) => {
        if (!s.draft) return;
        const m = s.draft.media.find((x) => x.id === mediaId);
        if (!m) return;
        m.status       = 'failed';
        m.errorMessage = error;
        m.retryCount  += 1;
      });
    },

    retryUpload(mediaId) {
      set((s) => {
        if (!s.draft) return;
        const m = s.draft.media.find((x) => x.id === mediaId);
        if (!m) return;
        m.status        = 'queued';
        m.errorMessage  = undefined;
        m.uploadedChunks = 0;
        m.bytesUploaded  = 0;
        m.progress       = 0;
      });
    },

    pauseUpload(mediaId) {
      set((s) => {
        if (!s.draft) return;
        const m = s.draft.media.find((x) => x.id === mediaId);
        if (!m) return;
        m.status = 'paused';
      });
    },

    resumeUpload(mediaId) {
      set((s) => {
        if (!s.draft) return;
        const m = s.draft.media.find((x) => x.id === mediaId);
        if (!m || m.status !== 'paused') return;
        m.status = 'queued';
      });
    },

    cancelUpload(mediaId) {
      set((s) => {
        if (!s.draft) return;
        const m = s.draft.media.find((x) => x.id === mediaId);
        if (!m) return;
        m.status = 'cancelled';
      });
    },

    setNetworkQuality(q) {
      set((s) => { s.networkQuality = q; });
    },

    getQueueStats() {
      const { draft, networkQuality } = get();
      const media = draft?.media ?? [];
      const total        = media.length;
      const queued       = media.filter((m) => m.status === 'queued').length;
      const uploading    = media.filter((m) => m.status === 'uploading').length;
      const done         = media.filter((m) => m.status === 'done').length;
      const failed       = media.filter((m) => m.status === 'failed').length;
      const paused       = media.filter((m) => m.status === 'paused').length;
      const totalBytes   = media.reduce((a, m) => a + (m.compressedBytes ?? m.originalBytes), 0);
      const uploadedBytes= media.reduce((a, m) => a + m.bytesUploaded, 0);
      return { total, queued, uploading, done, failed, paused, totalBytes, uploadedBytes, networkQuality };
    },
  })),
);
