import type { EmergencyType, EmergencySeverity, GeoCoordinate, EmergencyMedia } from './emergency.types';

// ─────────────────────────────────────────────
// Incident Categories (extended)
// ─────────────────────────────────────────────

export type IncidentCategory =
  | 'medical'
  | 'fire'
  | 'road_accident'
  | 'women_safety'
  | 'flood'
  | 'crime'
  | 'infrastructure'
  | 'disaster'
  | 'other';

export const INCIDENT_CATEGORIES: Record<IncidentCategory, {
  label:       string;
  emoji:       string;
  color:       string;
  description: string;
  defaultSeverity: EmergencySeverity;
}> = {
  medical:        { label: 'Medical',          emoji: '🚑', color: '#E53E3E', description: 'Injury, illness, health emergency', defaultSeverity: 'critical' },
  fire:           { label: 'Fire',             emoji: '🔥', color: '#DD6B20', description: 'Fire, explosion, smoke', defaultSeverity: 'critical' },
  road_accident:  { label: 'Road Accident',    emoji: '🚗', color: '#D69E2E', description: 'Vehicle collision, road hazard', defaultSeverity: 'high' },
  women_safety:   { label: 'Women Safety',     emoji: '🛡️', color: '#805AD5', description: 'Harassment, threat, unsafe situation', defaultSeverity: 'high' },
  flood:          { label: 'Flood',            emoji: '🌊', color: '#3182CE', description: 'Flooding, waterlogging, drainage failure', defaultSeverity: 'high' },
  crime:          { label: 'Crime',            emoji: '⚠️', color: '#E53E3E', description: 'Theft, assault, suspicious activity', defaultSeverity: 'high' },
  infrastructure: { label: 'Infrastructure',  emoji: '🏗️', color: '#718096', description: 'Road damage, power failure, building collapse', defaultSeverity: 'medium' },
  disaster:       { label: 'Disaster',         emoji: '🌪️', color: '#744210', description: 'Earthquake, cyclone, landslide', defaultSeverity: 'critical' },
  other:          { label: 'Other',            emoji: '📋', color: '#4A5568', description: 'Other emergency or incident', defaultSeverity: 'medium' },
};

// ─────────────────────────────────────────────
// Media Upload
// ─────────────────────────────────────────────

export type MediaType       = 'photo' | 'video' | 'audio' | 'document';
export type UploadStatus    = 'idle' | 'queued' | 'compressing' | 'uploading' | 'paused' | 'done' | 'failed' | 'cancelled';
export type NetworkQuality  = 'unknown' | 'offline' | 'poor' | 'good' | 'excellent';

export interface MediaUploadItem {
  id:              string;
  incidentDraftId: string;
  type:            MediaType;
  localUri:        string;
  thumbnailUri?:   string;
  fileName:        string;
  mimeType:        string;
  originalBytes:   number;
  compressedBytes?: number;
  durationSec?:    number;       // video/audio
  width?:          number;       // photo/video
  height?:         number;
  capturedAt:      string;
  status:          UploadStatus;
  progress:        number;       // 0..1
  bytesUploaded:   number;
  remoteId?:       string;
  remoteUrl?:      string;
  errorMessage?:   string;
  retryCount:      number;
  maxRetries:      number;
  queuedAt:        string;
  startedAt?:      string;
  completedAt?:    string;
  chunkSize:       number;       // bytes per chunk (for resumable upload)
  uploadedChunks:  number;
  totalChunks:     number;
}

// ─────────────────────────────────────────────
// Incident Draft
// ─────────────────────────────────────────────

export type DraftStatus = 'draft' | 'submitting' | 'submitted' | 'failed';

export interface IncidentDraft {
  id:              string;
  status:          DraftStatus;
  category:        IncidentCategory;
  severity:        EmergencySeverity;
  title:           string;
  description:     string;
  location?:       GeoCoordinate;
  address?:        string;
  mapTagged:       boolean;
  media:           MediaUploadItem[];
  isAnonymous:     boolean;
  createdAt:       string;
  updatedAt:       string;
  submittedAt?:    string;
  remoteIncidentId?: string;
  validationErrors?: Partial<Record<keyof IncidentDraft, string>>;
}

// ─────────────────────────────────────────────
// Upload Queue
// ─────────────────────────────────────────────

export interface UploadQueueStats {
  total:      number;
  queued:     number;
  uploading:  number;
  done:       number;
  failed:     number;
  paused:     number;
  totalBytes: number;
  uploadedBytes: number;
  networkQuality: NetworkQuality;
  estimatedSecondsRemaining?: number;
}

// ─────────────────────────────────────────────
// Incident Timeline (history view)
// ─────────────────────────────────────────────

export type IncidentTimelineEventType =
  | 'reported'
  | 'acknowledged'
  | 'assigned'
  | 'update'
  | 'media_added'
  | 'resolved'
  | 'closed'
  | 'escalated';

export interface IncidentTimelineEvent {
  id:        string;
  type:      IncidentTimelineEventType;
  message:   string;
  author?:   string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

export interface IncidentRecord {
  id:            string;
  draftId:       string;
  category:      IncidentCategory;
  severity:      EmergencySeverity;
  title:         string;
  description:   string;
  location?:     GeoCoordinate;
  address?:      string;
  status:        'open' | 'in_progress' | 'resolved' | 'closed';
  mediaCount:    number;
  reportedAt:    string;
  updatedAt:     string;
  resolvedAt?:   string;
  timeline:      IncidentTimelineEvent[];
}
