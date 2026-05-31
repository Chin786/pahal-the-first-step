import type { GeoCoordinate } from '@/types/emergency.types';

export interface TrackedEntity {
  id: string;
  type: 'volunteer' | 'responder' | 'incident';
  location: GeoCoordinate;
  lastUpdatedAt: string;
  metadata?: Record<string, unknown>;
}

export interface TrackingSession {
  incidentId: string;
  entities: TrackedEntity[];
  startedAt: string;
  isActive: boolean;
}
