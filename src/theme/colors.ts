/**
 * PAHAL Design System — Color Tokens
 * Trustworthy · Operational · Mission-Critical
 */
export const Colors = {
  // ─── Brand Primary ──────────────────────────────────────────────
  primary: {
    50:  '#EFF6FF',
    100: '#DBEAFE',
    200: '#BFDBFE',
    300: '#93C5FD',
    400: '#60A5FA',
    500: '#3B82F6',
    600: '#2563EB',   // PRIMARY
    700: '#1D4ED8',
    800: '#1E40AF',
    900: '#1E3A8A',
    950: '#172554',
  },

  // ─── Emergency / SOS ────────────────────────────────────────────
  emergency: {
    50:  '#FEF2F2',
    100: '#FEE2E2',
    200: '#FECACA',
    300: '#FCA5A5',
    400: '#F87171',
    500: '#EF4444',   // EMERGENCY
    600: '#DC2626',
    700: '#B91C1C',
    800: '#991B1B',
    900: '#7F1D1D',
    950: '#450A0A',
  },

  // ─── Success / Safe ─────────────────────────────────────────────
  success: {
    50:  '#F0FDF4',
    100: '#DCFCE7',
    200: '#BBF7D0',
    300: '#86EFAC',
    400: '#4ADE80',
    500: '#22C55E',   // SUCCESS
    600: '#16A34A',
    700: '#15803D',
    800: '#166534',
    900: '#14532D',
    950: '#052E16',
  },

  // ─── Warning ────────────────────────────────────────────────────
  warning: {
    50:  '#FFFBEB',
    100: '#FEF3C7',
    200: '#FDE68A',
    300: '#FCD34D',
    400: '#FBBF24',
    500: '#F59E0B',   // WARNING
    600: '#D97706',
    700: '#B45309',
    800: '#92400E',
    900: '#78350F',
    950: '#451A03',
  },

  // ─── AI / Intelligence ──────────────────────────────────────────
  ai: {
    50:  '#F5F3FF',
    100: '#EDE9FE',
    200: '#DDD6FE',
    300: '#C4B5FD',
    400: '#A78BFA',
    500: '#8B5CF6',   // AI
    600: '#7C3AED',
    700: '#6D28D9',
    800: '#5B21B6',
    900: '#4C1D95',
    950: '#2E1065',
  },

  // ─── Infrastructure / Info ──────────────────────────────────────
  info: {
    50:  '#F0F9FF',
    100: '#E0F2FE',
    200: '#BAE6FD',
    300: '#7DD3FC',
    400: '#38BDF8',
    500: '#0EA5E9',   // INFO / INFRA
    600: '#0284C7',
    700: '#0369A1',
    800: '#075985',
    900: '#0C4A6E',
    950: '#082F49',
  },

  // ─── Neutral / Slate ────────────────────────────────────────────
  neutral: {
    0:    '#FFFFFF',
    50:   '#F8FAFC',
    100:  '#F1F5F9',
    200:  '#E2E8F0',
    300:  '#CBD5E1',
    400:  '#94A3B8',
    500:  '#64748B',
    600:  '#475569',
    700:  '#334155',
    800:  '#1E293B',
    850:  '#172033',
    900:  '#111827',
    950:  '#0F172A',
    1000: '#000000',
  },

  // ─── Semantic Surfaces ──────────────────────────────────────────
  surface: {
    bg:          '#0F172A',   // deepest background
    base:        '#111827',   // card/page background
    raised:      '#1E293B',   // elevated surfaces
    overlay:     '#334155',   // modals, dropdowns
    border:      '#1E293B',   // default borders
    borderMuted: '#334155',   // subtle borders
    divider:     'rgba(255,255,255,0.06)',
    scrim:       'rgba(0,0,0,0.72)',
  },

  // ─── Semantic Text ──────────────────────────────────────────────
  text: {
    primary:   '#FFFFFF',
    secondary: '#CBD5E1',
    tertiary:  '#94A3B8',
    disabled:  '#475569',
    inverse:   '#0F172A',
    link:      '#60A5FA',
    emergency: '#F87171',
  },

  // ─── Role Identity Colors ────────────────────────────────────────
  role: {
    citizen:   '#2563EB',
    volunteer: '#22C55E',
    ngo:       '#F59E0B',
    admin:     '#8B5CF6',
  },

  // ─── Semantic State Backgrounds ─────────────────────────────────
  state: {
    emergencyBg:  'rgba(239,68,68,0.12)',
    successBg:    'rgba(34,197,94,0.12)',
    warningBg:    'rgba(245,158,11,0.12)',
    infoBg:       'rgba(14,165,233,0.12)',
    aiBg:         'rgba(139,92,246,0.12)',
    primaryBg:    'rgba(37,99,235,0.12)',
    disabledBg:   'rgba(71,85,105,0.24)',
  },

  // ─── Gradient Definitions ────────────────────────────────────────
  gradient: {
    emergency: ['#EF4444', '#DC2626'],
    primary:   ['#3B82F6', '#2563EB'],
    success:   ['#22C55E', '#16A34A'],
    ai:        ['#8B5CF6', '#6D28D9'],
    dark:      ['#1E293B', '#0F172A'],
    shimmer:   ['#1E293B', '#334155', '#1E293B'],
  },

  // ─── Transparency Utilities ──────────────────────────────────────
  alpha: {
    white4:  'rgba(255,255,255,0.04)',
    white8:  'rgba(255,255,255,0.08)',
    white12: 'rgba(255,255,255,0.12)',
    white16: 'rgba(255,255,255,0.16)',
    white24: 'rgba(255,255,255,0.24)',
    white40: 'rgba(255,255,255,0.40)',
    black40: 'rgba(0,0,0,0.40)',
    black60: 'rgba(0,0,0,0.60)',
    black72: 'rgba(0,0,0,0.72)',
  },

  transparent: 'transparent',
  white: '#FFFFFF',
  black: '#000000',
} as const;

export type ColorPath = typeof Colors;
