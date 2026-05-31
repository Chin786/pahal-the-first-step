export const API_ENDPOINTS = {
  // Auth
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    ME: '/auth/me',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
    SEND_OTP: '/auth/send-otp',
    VERIFY_OTP: '/auth/verify-otp',
    VERIFY_EMAIL: '/auth/verify-email',
  },

  // Users
  USERS: {
    BASE: '/users',
    BY_ID: (id: string) => `/users/${id}`,
    PROFILE: (id: string) => `/users/${id}/profile`,
    AVATAR: (id: string) => `/users/${id}/avatar`,
    NOTIFICATION_PREFERENCES: (id: string) => `/users/${id}/notification-preferences`,
    DEACTIVATE: (id: string) => `/users/${id}/deactivate`,
  },

  // Incidents / Emergencies
  INCIDENTS: {
    BASE: '/incidents',
    BY_ID: (id: string) => `/incidents/${id}`,
    SOS: '/incidents/sos',
    NEARBY: '/incidents/nearby',
    MINE: '/incidents/mine',
    ASSIGNED: '/incidents/assigned',
    TIMELINE: (id: string) => `/incidents/${id}/timeline`,
    STATUS: (id: string) => `/incidents/${id}/status`,
    ASSIGN: (id: string) => `/incidents/${id}/assign`,
    RESOLVE: (id: string) => `/incidents/${id}/resolve`,
    CANCEL: (id: string) => `/incidents/${id}/cancel`,
    ESCALATE: (id: string) => `/incidents/${id}/escalate`,
    MEDIA: (id: string) => `/incidents/${id}/media`,
  },

  // Volunteers
  VOLUNTEERS: {
    BASE: '/volunteers',
    BY_ID: (id: string) => `/volunteers/${id}`,
    NEARBY: '/volunteers/nearby',
    AVAILABILITY: (id: string) => `/volunteers/${id}/availability`,
    LOCATION: (id: string) => `/volunteers/${id}/location`,
    MISSIONS: (id: string) => `/volunteers/${id}/missions`,
    VERIFY: (id: string) => `/volunteers/${id}/verify`,
  },

  // NGOs
  NGOS: {
    BASE: '/ngos',
    BY_ID: (id: string) => `/ngos/${id}`,
    RESOURCES: (id: string) => `/ngos/${id}/resources`,
    VERIFY: (id: string) => `/ngos/${id}/verify`,
    REPORTS: (id: string) => `/ngos/${id}/reports`,
  },

  // Media
  MEDIA: {
    UPLOAD: '/media/upload',
    UPLOAD_URL: '/media/upload-url',
    BY_ID: (id: string) => `/media/${id}`,
    DELETE: (id: string) => `/media/${id}`,
  },

  // Notifications
  NOTIFICATIONS: {
    BASE: '/notifications',
    BY_ID: (id: string) => `/notifications/${id}`,
    READ: (id: string) => `/notifications/${id}/read`,
    READ_ALL: '/notifications/read-all',
    UNREAD_COUNT: '/notifications/unread-count',
    PUSH_TOKEN: '/notifications/push-token',
  },

  // Admin
  ADMIN: {
    DASHBOARD: '/admin/dashboard',
    USERS: '/admin/users',
    USER_BY_ID: (id: string) => `/admin/users/${id}`,
    BAN_USER: (id: string) => `/admin/users/${id}/ban`,
    INCIDENTS: '/admin/incidents',
    ANALYTICS: '/admin/analytics',
    BROADCAST: '/admin/broadcast',
    MODERATION_QUEUE: '/admin/moderation',
    MODERATE: (id: string) => `/admin/moderation/${id}`,
  },

  // Location
  LOCATION: {
    GEOCODE: '/location/geocode',
    REVERSE_GEOCODE: '/location/reverse-geocode',
    BROADCAST: '/location/broadcast',
  },
} as const;
