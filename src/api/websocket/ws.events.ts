export const WS_EVENTS = {
  // Connection lifecycle
  CONNECT: 'connect',
  DISCONNECT: 'disconnect',
  RECONNECT: 'reconnect',
  ERROR: 'error',

  // Incident events
  INCIDENT_CREATED: 'incident:created',
  INCIDENT_UPDATED: 'incident:updated',
  INCIDENT_STATUS_CHANGED: 'incident:status_changed',
  INCIDENT_ASSIGNED: 'incident:assigned',
  INCIDENT_RESOLVED: 'incident:resolved',
  INCIDENT_NEARBY: 'incident:nearby',

  // SOS events
  SOS_TRIGGERED: 'sos:triggered',
  SOS_ACKNOWLEDGED: 'sos:acknowledged',
  SOS_RESPONDER_EN_ROUTE: 'sos:responder_en_route',
  SOS_RESOLVED: 'sos:resolved',

  // Location events
  LOCATION_UPDATE: 'location:update',
  VOLUNTEER_LOCATION: 'location:volunteer',
  RESPONDER_LOCATION: 'location:responder',

  // Notification events
  NOTIFICATION_RECEIVED: 'notification:received',
  EMERGENCY_ALERT: 'notification:emergency_alert',
  BROADCAST_ALERT: 'notification:broadcast',

  // Room events
  JOIN_ROOM: 'room:join',
  LEAVE_ROOM: 'room:leave',
  ROOM_MESSAGE: 'room:message',

  // Volunteer events
  VOLUNTEER_STATUS_CHANGED: 'volunteer:status_changed',
  VOLUNTEER_ASSIGNED: 'volunteer:assigned',
} as const;

export type WSEvent = (typeof WS_EVENTS)[keyof typeof WS_EVENTS];

export interface WSMessage<T = unknown> {
  event: WSEvent;
  data: T;
  timestamp: string;
  roomId?: string;
}
