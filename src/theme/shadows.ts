import { Platform, ViewStyle } from 'react-native';

type ShadowStyle = Pick<ViewStyle, 'shadowColor' | 'shadowOffset' | 'shadowOpacity' | 'shadowRadius' | 'elevation'>;

function makeShadow(
  iosColor: string,
  iosOffset: { width: number; height: number },
  iosOpacity: number,
  iosRadius: number,
  androidElevation: number,
): ShadowStyle {
  return Platform.select({
    ios: {
      shadowColor:   iosColor,
      shadowOffset:  iosOffset,
      shadowOpacity: iosOpacity,
      shadowRadius:  iosRadius,
    },
    android: { elevation: androidElevation },
    default: {},
  }) as ShadowStyle;
}

export const Shadows = {
  // ─── Neutral elevation ───────────────────────────
  none: makeShadow('#000', { width: 0, height: 0 }, 0, 0, 0),

  xs: makeShadow('#000', { width: 0, height: 1 }, 0.06, 2,  1),
  sm: makeShadow('#000', { width: 0, height: 2 }, 0.10, 4,  2),
  md: makeShadow('#000', { width: 0, height: 4 }, 0.14, 8,  4),
  lg: makeShadow('#000', { width: 0, height: 8 }, 0.18, 16, 8),
  xl: makeShadow('#000', { width: 0, height: 16}, 0.24, 24, 16),
  '2xl': makeShadow('#000', { width: 0, height: 24}, 0.30, 40, 24),

  // ─── Colored semantic shadows ────────────────────
  primary: makeShadow('#2563EB', { width: 0, height: 4 }, 0.40, 12, 8),

  emergency: makeShadow('#EF4444', { width: 0, height: 4 }, 0.50, 16, 12),
  emergencyLg: makeShadow('#EF4444', { width: 0, height: 8 }, 0.60, 24, 20),

  success: makeShadow('#22C55E', { width: 0, height: 4 }, 0.40, 12, 8),
  warning: makeShadow('#F59E0B', { width: 0, height: 4 }, 0.40, 12, 8),
  ai:      makeShadow('#8B5CF6', { width: 0, height: 4 }, 0.40, 12, 8),
  info:    makeShadow('#0EA5E9', { width: 0, height: 4 }, 0.35, 12, 8),

  // ─── Card glow ───────────────────────────────────
  cardGlow: makeShadow('#2563EB', { width: 0, height: 2 }, 0.20, 8, 4),
} as const;

export type ShadowKey = keyof typeof Shadows;
