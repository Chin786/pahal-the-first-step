import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { EmergencyType, EmergencySeverity, GeoCoordinate } from '@/types/emergency.types';
import type {
  SOSSession, SOSPhase, EvidenceItem, ContactAlert,
  SOSTimelineEntry, SOSEventType, ResponderInfo,
} from '@/types/sos.types';

// ─────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────

function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

function makeTimelineEntry(
  eventType: SOSEventType,
  label:     string,
  detail?:   string,
): SOSTimelineEntry {
  const EVENT_META: Record<SOSEventType, { icon: string; color: string }> = {
    session_started:    { icon: '🚨', color: '#E53E3E' },
    location_acquired:  { icon: '📍', color: '#3182CE' },
    alert_sent:         { icon: '📱', color: '#805AD5' },
    evidence_captured:  { icon: '📷', color: '#DD6B20' },
    evidence_uploaded:  { icon: '☁️', color: '#38A169' },
    status_changed:     { icon: '🔄', color: '#3182CE' },
    responder_assigned: { icon: '🚑', color: '#E53E3E' },
    note_added:         { icon: '📝', color: '#718096' },
    session_resolved:   { icon: '✅', color: '#38A169' },
    session_cancelled:  { icon: '❌', color: '#718096' },
  };
  const meta = EVENT_META[eventType];
  return { id: uid(), eventType, label, detail, timestamp: new Date().toISOString(), ...meta };
}

// ─────────────────────────────────────────────
// State shape
// ─────────────────────────────────────────────

interface SOSStore {
  session:   SOSSession | null;
  responder: ResponderInfo | null;

  // Lifecycle
  startSession:  (type: EmergencyType, severity: EmergencySeverity) => void;
  confirmSession:(description?: string) => void;
  activateSession:() => void;
  resolveSession: () => void;
  cancelSession:  () => void;

  // Location
  updateLocation: (coords: GeoCoordinate, address?: string) => void;

  // Evidence
  addEvidence:       (item: EvidenceItem) => void;
  updateEvidenceUpload:(localId: string, progress: number, remoteId?: string, error?: string) => void;

  // Contacts
  addContactAlert:    (alert: ContactAlert) => void;
  updateAlertStatus:  (id: string, status: ContactAlert['status'], deliveredAt?: string) => void;

  // Responder
  setResponder: (r: ResponderInfo) => void;

  // Timeline
  addTimelineEntry: (eventType: SOSEventType, label: string, detail?: string) => void;

  // Reset
  resetSession: () => void;
}

// ─────────────────────────────────────────────
// Store
// ─────────────────────────────────────────────

export const useSOSStore = create<SOSStore>()(
  immer((set) => ({
    session:   null,
    responder: null,

    startSession(type, severity) {
      set((s) => {
        s.session = {
          id:            uid(),
          phase:         'activating',
          type,
          severity,
          status:        'pending',
          startedAt:     new Date().toISOString(),
          evidence:      [],
          contactAlerts: [],
          timeline:      [makeTimelineEntry('session_started', 'Emergency session started')],
        };
      });
    },

    confirmSession(description) {
      set((s) => {
        if (!s.session) return;
        s.session.phase       = 'confirming';
        s.session.description = description;
      });
    },

    activateSession() {
      set((s) => {
        if (!s.session) return;
        s.session.phase  = 'active';
        s.session.status = 'pending';
      });
    },

    resolveSession() {
      set((s) => {
        if (!s.session) return;
        s.session.phase      = 'resolved';
        s.session.status     = 'resolved';
        s.session.resolvedAt = new Date().toISOString();
        s.session.timeline.push(makeTimelineEntry('session_resolved', 'Session marked safe'));
      });
    },

    cancelSession() {
      set((s) => {
        if (!s.session) return;
        s.session.phase      = 'cancelled';
        s.session.status     = 'cancelled';
        s.session.resolvedAt = new Date().toISOString();
        s.session.timeline.push(makeTimelineEntry('session_cancelled', 'Session cancelled'));
      });
    },

    updateLocation(coords, address) {
      set((s) => {
        if (!s.session) return;
        const isFirst = !s.session.location;
        s.session.location = coords;
        if (address) s.session.address = address;
        if (isFirst) {
          s.session.timeline.push(
            makeTimelineEntry('location_acquired', 'Location acquired', address),
          );
        }
      });
    },

    addEvidence(item) {
      set((s) => {
        if (!s.session) return;
        s.session.evidence.push(item);
        s.session.timeline.push(
          makeTimelineEntry('evidence_captured', `${item.type} captured`),
        );
      });
    },

    updateEvidenceUpload(localId, progress, remoteId, error) {
      set((s) => {
        if (!s.session) return;
        const item = s.session.evidence.find((e) => e.localId === localId);
        if (!item) return;
        item.uploadProgress = progress;
        if (remoteId) {
          item.remoteId      = remoteId;
          item.uploadStatus  = 'done';
          s.session.timeline.push(makeTimelineEntry('evidence_uploaded', `${item.type} uploaded`));
        } else if (error) {
          item.uploadStatus  = 'failed';
          item.errorMessage  = error;
        } else {
          item.uploadStatus  = 'uploading';
        }
      });
    },

    addContactAlert(alert) {
      set((s) => {
        if (!s.session) return;
        s.session.contactAlerts.push(alert);
        s.session.timeline.push(
          makeTimelineEntry('alert_sent', `Alert sent to ${alert.name}`, alert.channel),
        );
      });
    },

    updateAlertStatus(id, status, deliveredAt) {
      set((s) => {
        if (!s.session) return;
        const alert = s.session.contactAlerts.find((a) => a.id === id);
        if (!alert) return;
        alert.status = status;
        if (deliveredAt) alert.deliveredAt = deliveredAt;
      });
    },

    setResponder(r) {
      set((s) => {
        s.responder = r;
        if (s.session) {
          s.session.timeline.push(
            makeTimelineEntry('responder_assigned', `${r.name} assigned`, r.role),
          );
        }
      });
    },

    addTimelineEntry(eventType, label, detail) {
      set((s) => {
        if (!s.session) return;
        s.session.timeline.push(makeTimelineEntry(eventType, label, detail));
      });
    },

    resetSession() {
      set((s) => {
        s.session   = null;
        s.responder = null;
      });
    },
  })),
);

// Selectors
export const selectSOSPhase   = (s: SOSStore) => s.session?.phase ?? 'idle';
export const selectSOSSession = (s: SOSStore) => s.session;
export const selectResponder  = (s: SOSStore) => s.responder;
