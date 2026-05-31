/**
 * PAHAL Route Constants
 * Single source of truth for all navigation paths
 */

export const ROUTES = {
  // ─── Auth Stack ──────────────────────────────────────────────────
  AUTH_SPLASH:      '/(auth)/splash',
  AUTH_ONBOARDING:  '/(auth)/onboarding',
  AUTH_LOGIN:       '/(auth)/login',
  AUTH_SIGNUP:      '/(auth)/signup',
  AUTH_OTP:         '/(auth)/otp',

  // ─── Citizen ─────────────────────────────────────────────────────
  CITIZEN_HOME:      '/(citizen)',
  CITIZEN_SOS:       '/(citizen)/sos',
  CITIZEN_INCIDENTS: '/(citizen)/incidents',
  CITIZEN_ALERTS:    '/(citizen)/alerts',
  CITIZEN_PROFILE:   '/(citizen)/profile',

  // ─── Volunteer ───────────────────────────────────────────────────
  VOLUNTEER_HOME:        '/(volunteer)',
  VOLUNTEER_ASSIGNMENTS: '/(volunteer)/assignments',
  VOLUNTEER_MAP:         '/(volunteer)/map',
  VOLUNTEER_HISTORY:     '/(volunteer)/history',
  VOLUNTEER_PROFILE:     '/(volunteer)/profile',

  // ─── NGO ──────────────────────────────────────────────────────────
  NGO_HOME:     '/(ngo)',
  NGO_RESOURCES:'/(ngo)/resources',
  NGO_REPORTS:  '/(ngo)/reports',
  NGO_MAP:      '/(ngo)/map',
  NGO_PROFILE:  '/(ngo)/profile',

  // ─── Admin ───────────────────────────────────────────────────────
  ADMIN_HOME:       '/(admin)',
  ADMIN_INCIDENTS:  '/(admin)/incidents',
  ADMIN_MODERATION: '/(admin)/moderation',
  ADMIN_ANALYTICS:  '/(admin)/analytics',
  ADMIN_USERS:      '/(admin)/users',
} as const;

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES];

/**
 * Deep-link URI map  (scheme: pahal://)
 * pahal://login          → ROUTES.AUTH_LOGIN
 * pahal://sos            → ROUTES.CITIZEN_SOS
 * pahal://incidents      → ROUTES.CITIZEN_INCIDENTS
 * pahal://alerts         → ROUTES.CITIZEN_ALERTS
 * pahal://admin          → ROUTES.ADMIN_HOME
 */
export const DEEP_LINK_MAP: Record<string, AppRoute> = {
  splash:      ROUTES.AUTH_SPLASH,
  onboarding:  ROUTES.AUTH_ONBOARDING,
  login:       ROUTES.AUTH_LOGIN,
  signup:      ROUTES.AUTH_SIGNUP,
  otp:         ROUTES.AUTH_OTP,
  home:        ROUTES.CITIZEN_HOME,
  sos:         ROUTES.CITIZEN_SOS,
  incidents:   ROUTES.CITIZEN_INCIDENTS,
  alerts:      ROUTES.CITIZEN_ALERTS,
  profile:     ROUTES.CITIZEN_PROFILE,
  admin:       ROUTES.ADMIN_HOME,
};
