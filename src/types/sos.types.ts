import type { EmergencyType, EmergencySeverity, EmergencyStatus, GeoCoordinate } from './emergency.types';

// ─────────────────────────────────────────────
// SOS Session
// ─────────────────────────────────────────────

export type SOSPhase =
  | 'idle'
  | 'activating'
  | 'confirming'
  | 'active'
  | 'resolved'
  | 'cancelled';

export interface SOSSession {
  id:            string;
  phase:         SOSPhase;
  type:          EmergencyType;
  severity:      EmergencySeverity;
  status:        EmergencyStatus;
  description?:  string;
  location?:     GeoCoordinate;
  address?:      string;
  startedAt:     string;
  resolvedAt?:   string;
  incidentId?:   string;
  evidence:      EvidenceItem[];
  contactAlerts: ContactAlert[];
  timeline:      SOSTimelineEntry[];
}

// ─────────────────────────────────────────────
// Voice Trigger
// ─────────────────────────────────────────────

export type VoiceListeningState = 'idle' | 'listening' | 'detected' | 'error';

export interface VoiceState {
  listeningState:   VoiceListeningState;
  detectedKeyword?: string;
  confidence?:      number;
  errorMessage?:    string;
  amplitudes:       number[];
}

// ─────────────────────────────────────────────
// Evidence
// ─────────────────────────────────────────────

export type EvidenceType  = 'photo' | 'video' | 'audio';
export type UploadStatus  = 'queued' | 'uploading' | 'done' | 'failed';

export interface EvidenceItem {
  localId:        string;
  type:           EvidenceType;
  localUri:       string;
  thumbnailUri?:  string;
  durationSec?:   number;
  sizeBytes?:     number;
  capturedAt:     string;
  uploadStatus:   UploadStatus;
  uploadProgress: number;
  remoteId?:      string;
  errorMessage?:  string;
}

// ─────────────────────────────────────────────
// Contact Alerts
// ─────────────────────────────────────────────

export type AlertChannel = 'sms' | 'whatsapp' | 'call' | 'push';
export type AlertStatus  = 'pending' | 'sent' | 'delivered' | 'failed';

export interface ContactAlert {
  id:           string;
  contactId:    string;
  name:         string;
  phone:        string;
  channel:      AlertChannel;
  status:       AlertStatus;
  sentAt?:      string;
  deliveredAt?: string;
  message:      string;
}

// ─────────────────────────────────────────────
// Timeline
// ─────────────────────────────────────────────

export type SOSEventType =
  | 'session_started'
  | 'location_acquired'
  | 'alert_sent'
  | 'evidence_captured'
  | 'evidence_uploaded'
  | 'status_changed'
  | 'responder_assigned'
  | 'note_added'
  | 'session_resolved'
  | 'session_cancelled';

export interface SOSTimelineEntry {
  id:        string;
  eventType: SOSEventType;
  label:     string;
  detail?:   string;
  timestamp: string;
  icon:      string;
  color:     string;
}

// ─────────────────────────────────────────────
// Responder
// ─────────────────────────────────────────────

export interface ResponderInfo {
  id:          string;
  name:        string;
  role:        string;
  phone?:      string;
  avatarUrl?:  string;
  etaMinutes?: number;
  location?:   GeoCoordinate;
  unit?:       string;
}
