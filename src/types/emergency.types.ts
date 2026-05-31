export type EmergencyType =
  | 'medical'
  | 'fire'
  | 'flood'
  | 'earthquake'
  | 'accident'
  | 'violence'
  | 'missing_person'
  | 'infrastructure'
  | 'other';

export type EmergencyStatus =
  | 'pending'
  | 'dispatched'
  | 'en_route'
  | 'on_site'
  | 'resolved'
  | 'cancelled'
  | 'escalated';

export type EmergencySeverity = 'critical' | 'high' | 'medium' | 'low';

export interface GeoCoordinate {
  latitude: number;
  longitude: number;
  accuracy?: number;
  altitude?: number;
  heading?: number;
  speed?: number;
}

export interface EmergencyMedia {
  id: string;
  url: string;
  thumbnailUrl?: string;
  type: 'image' | 'video' | 'audio';
  mimeType: string;
  sizeBytes: number;
  uploadedAt: string;
}

export interface EmergencyIncident {
  id: string;
  type: EmergencyType;
  status: EmergencyStatus;
  severity: EmergencySeverity;
  title: string;
  description?: string;
  location: GeoCoordinate;
  address?: string;
  reportedBy: string;
  assignedTo?: string[];
  media?: EmergencyMedia[];
  timeline?: EmergencyTimelineEvent[];
  metadata?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
}

export interface EmergencyTimelineEvent {
  id: string;
  incidentId: string;
  type: 'status_change' | 'note' | 'media_added' | 'volunteer_assigned' | 'broadcast';
  message: string;
  performedBy: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

export interface SOSPayload {
  type: EmergencyType;
  severity: EmergencySeverity;
  location: GeoCoordinate;
  description?: string;
  mediaIds?: string[];
}

export interface EmergencyFilter {
  status?: EmergencyStatus[];
  type?: EmergencyType[];
  severity?: EmergencySeverity[];
  dateFrom?: string;
  dateTo?: string;
  assignedToMe?: boolean;
  nearMe?: boolean;
  radiusKm?: number;
}
