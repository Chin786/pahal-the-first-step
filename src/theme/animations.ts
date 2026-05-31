/**
 * PAHAL Design System — Animation Tokens
 * Consistent motion across all micro-interactions, transitions, and alerts.
 *
 * Durations follow the 100ms-unit rule:
 *   — micro-interactions: 100–200ms
 *   — transitions:        200–400ms
 *   — complex/modal:      400–600ms
 */

// ─── Duration (ms) ────────────────────────────────────────────────────────────
export const AnimationDuration = {
  /** Immediate — icon swap, color change */
  instant:    0,
  /** Micro-interaction — ripple, tap feedback */
  micro:      100,
  /** Fast — tooltip appear, chip toggle */
  fast:       150,
  /** Default — button press, state change */
  normal:     200,
  /** Medium — card expand, slide-in */
  medium:     300,
  /** Slow — modal enter, route transition */
  slow:       400,
  /** Deliberate — onboarding, SOS countdown */
  deliberate: 600,
  /** Long — complex layout animation */
  long:       800,
} as const;

export type DurationKey = keyof typeof AnimationDuration;

// ─── Easing Curves (Bezier strings for CSS / Animated API) ───────────────────
export const AnimationEasing = {
  /** Linear — progress bars, loaders */
  linear:       'linear',
  /** Ease in — elements leaving screen */
  easeIn:       'cubic-bezier(0.4, 0.0, 1.0, 1.0)',
  /** Ease out — elements entering screen */
  easeOut:      'cubic-bezier(0.0, 0.0, 0.2, 1.0)',
  /** Ease in-out — shared-element transitions */
  easeInOut:    'cubic-bezier(0.4, 0.0, 0.2, 1.0)',
  /** Standard Material — default UI motion */
  standard:     'cubic-bezier(0.2, 0.0, 0.0, 1.0)',
  /** Decelerate — elements entering from edge */
  decelerate:   'cubic-bezier(0.0, 0.0, 0.2, 1.0)',
  /** Accelerate — elements exiting to edge */
  accelerate:   'cubic-bezier(0.4, 0.0, 1.0, 1.0)',
  /** Emphasized — expressive, large UI shifts */
  emphasized:   'cubic-bezier(0.2, 0.0, 0.0, 1.0)',
  /** Bounce — playful confirmation */
  bounce:       'cubic-bezier(0.34, 1.56, 0.64, 1.0)',
  /** Sharp — snappy alerts, SOS flash */
  sharp:        'cubic-bezier(0.4, 0.0, 0.6, 1.0)',
} as const;

export type EasingKey = keyof typeof AnimationEasing;

// ─── Spring Config (react-native-reanimated withSpring) ───────────────────────
/**
 * Each entry is a config object for `withSpring(value, config)`.
 * damping  — higher = less bounce
 * mass     — higher = slower oscillation
 * stiffness — higher = faster spring
 * overshootClamping — true prevents overshoot (use for alerts)
 * restDisplacementThreshold / restSpeedThreshold — settle precision
 */
export const SpringConfig = {
  /** Gentle — subtle hover/focus effects */
  gentle: {
    damping:                     20,
    mass:                        1,
    stiffness:                   100,
    overshootClamping:           false,
    restDisplacementThreshold:   0.01,
    restSpeedThreshold:          0.01,
  },

  /** Wobbly — playful badge/icon bounce */
  wobbly: {
    damping:                     8,
    mass:                        1,
    stiffness:                   180,
    overshootClamping:           false,
    restDisplacementThreshold:   0.01,
    restSpeedThreshold:          0.01,
  },

  /** Stiff — button press, chip select */
  stiff: {
    damping:                     26,
    mass:                        1,
    stiffness:                   300,
    overshootClamping:           false,
    restDisplacementThreshold:   0.01,
    restSpeedThreshold:          0.01,
  },

  /** Molasses — slow, heavy panel entrance */
  molasses: {
    damping:                     32,
    mass:                        1,
    stiffness:                   80,
    overshootClamping:           false,
    restDisplacementThreshold:   0.01,
    restSpeedThreshold:          0.01,
  },

  /** Snappy — SOS button activation, critical alerts */
  snappy: {
    damping:                     30,
    mass:                        0.5,
    stiffness:                   400,
    overshootClamping:           true,
    restDisplacementThreshold:   0.001,
    restSpeedThreshold:          0.001,
  },

  /** Modal — bottom sheet, dialog entrance */
  modal: {
    damping:                     28,
    mass:                        1,
    stiffness:                   200,
    overshootClamping:           false,
    restDisplacementThreshold:   0.01,
    restSpeedThreshold:          0.01,
  },

  /** Precise — map pin drop, coordinate lock */
  precise: {
    damping:                     40,
    mass:                        1,
    stiffness:                   500,
    overshootClamping:           true,
    restDisplacementThreshold:   0.001,
    restSpeedThreshold:          0.001,
  },
} as const;

export type SpringConfigKey = keyof typeof SpringConfig;

// ─── Haptic Intensity Map ─────────────────────────────────────────────────────
/**
 * Maps UI events to haptic feedback intensity labels.
 * Use with expo-haptics or react-native-haptic-feedback.
 *
 * 'light'   → ImpactFeedbackStyle.Light
 * 'medium'  → ImpactFeedbackStyle.Medium
 * 'heavy'   → ImpactFeedbackStyle.Heavy
 * 'success' → NotificationFeedbackType.Success
 * 'warning' → NotificationFeedbackType.Warning
 * 'error'   → NotificationFeedbackType.Error
 */
export const HapticPattern = {
  tap:           'light',
  buttonPress:   'medium',
  toggle:        'light',
  swipeComplete: 'medium',
  success:       'success',
  warning:       'warning',
  sosActivate:   'heavy',
  sosConfirm:    'error',
  alertCritical: 'heavy',
} as const;

export type HapticPatternKey = keyof typeof HapticPattern;
