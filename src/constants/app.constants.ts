export const APP_NAME = 'PAHAL';
export const APP_TAGLINE = 'Emergency Assistance & Civic Coordination';
export const APP_VERSION = '1.0.0';
export const APP_SCHEME = 'pahal';

export const API_TIMEOUT_MS = 30_000;
export const WS_RECONNECT_DELAY_MS = 3_000;
export const WS_MAX_RECONNECT_ATTEMPTS = 5;

export const LOCATION_UPDATE_INTERVAL_MS = 5_000;
export const LOCATION_DISTANCE_FILTER_M = 10;

export const SOS_COUNTDOWN_SECONDS = 5;
export const MAX_MEDIA_UPLOADS_PER_INCIDENT = 10;
export const MAX_IMAGE_SIZE_MB = 10;
export const MAX_VIDEO_SIZE_MB = 50;
export const MAX_VIDEO_DURATION_SECONDS = 60;

export const TOAST_DURATION_MS = 3_000;
export const DEBOUNCE_DELAY_MS = 300;
export const SEARCH_DEBOUNCE_DELAY_MS = 500;

export const SECURE_STORE_KEYS = {
  ACCESS_TOKEN: 'pahal_access_token',
  REFRESH_TOKEN: 'pahal_refresh_token',
  USER_DATA: 'pahal_user_data',
  DEVICE_PUSH_TOKEN: 'pahal_device_push_token',
} as const;

export const ASYNC_STORAGE_KEYS = {
  THEME_PREFERENCE: 'pahal_theme',
  ONBOARDED: 'pahal_onboarded',
  LAST_KNOWN_LOCATION: 'pahal_last_location',
  NOTIFICATION_PREFERENCES: 'pahal_notif_prefs',
} as const;

export const PAGINATION_DEFAULTS = {
  PAGE: 1,
  LIMIT: 20,
} as const;
