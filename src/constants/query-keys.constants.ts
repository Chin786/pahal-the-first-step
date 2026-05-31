export const QUERY_KEYS = {
  // Auth
  AUTH_ME: ['auth', 'me'] as const,

  // Incidents
  INCIDENTS: ['incidents'] as const,
  INCIDENT: (id: string) => ['incidents', id] as const,
  INCIDENTS_NEARBY: (lat: number, lng: number) => ['incidents', 'nearby', lat, lng] as const,
  MY_INCIDENTS: ['incidents', 'mine'] as const,

  // Volunteers
  VOLUNTEERS: ['volunteers'] as const,
  VOLUNTEER_PROFILE: (userId: string) => ['volunteers', userId] as const,
  VOLUNTEERS_NEARBY: (lat: number, lng: number) => ['volunteers', 'nearby', lat, lng] as const,

  // NGOs
  NGOS: ['ngos'] as const,
  NGO_PROFILE: (userId: string) => ['ngos', userId] as const,

  // Users
  USERS: ['users'] as const,
  USER_PROFILE: (userId: string) => ['users', userId] as const,

  // Notifications
  NOTIFICATIONS: ['notifications'] as const,
  UNREAD_COUNT: ['notifications', 'unread-count'] as const,

  // Media
  MEDIA_UPLOAD: ['media', 'upload'] as const,
} as const;
