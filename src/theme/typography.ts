import { Platform, TextStyle } from 'react-native';

/** Font families — Inter for UI, SpaceMono for mono/data */
export const FontFamily = {
  thin:      Platform.select({ ios: 'Inter-Thin',      android: 'Inter-Thin',      default: 'Inter' }),
  light:     Platform.select({ ios: 'Inter-Light',     android: 'Inter-Light',     default: 'Inter' }),
  regular:   Platform.select({ ios: 'Inter-Regular',   android: 'Inter-Regular',   default: 'Inter' }),
  medium:    Platform.select({ ios: 'Inter-Medium',    android: 'Inter-Medium',    default: 'Inter' }),
  semiBold:  Platform.select({ ios: 'Inter-SemiBold',  android: 'Inter-SemiBold',  default: 'Inter' }),
  bold:      Platform.select({ ios: 'Inter-Bold',      android: 'Inter-Bold',      default: 'Inter' }),
  extraBold: Platform.select({ ios: 'Inter-ExtraBold', android: 'Inter-ExtraBold', default: 'Inter' }),
  black:     Platform.select({ ios: 'Inter-Black',     android: 'Inter-Black',     default: 'Inter' }),
  mono:      Platform.select({ ios: 'SpaceMono-Regular', android: 'SpaceMono-Regular', default: 'monospace' }),
} as const;

/** Raw size scale in px */
export const FontSize = {
  '2xs':  10,
  xs:     12,
  sm:     13,
  base:   14,
  md:     15,
  lg:     16,
  xl:     18,
  '2xl':  20,
  '3xl':  22,
  '4xl':  24,
  '5xl':  28,
  '6xl':  32,
  '7xl':  36,
  '8xl':  40,
  '9xl':  48,
  '10xl': 56,
} as const;

/** Line height multipliers */
export const LineHeight = {
  none:    1.0,
  tight:   1.2,
  snug:    1.35,
  normal:  1.5,
  relaxed: 1.625,
  loose:   1.75,
} as const;

/** Letter spacing in px */
export const LetterSpacing = {
  tighter: -0.8,
  tight:   -0.4,
  normal:   0,
  wide:     0.25,
  wider:    0.5,
  widest:   1.2,
} as const;

/**
 * Composed typography presets — ready-to-spread into StyleSheet
 */
export const TextStyle_Presets = {
  // ─── Display ─────────────────────────────────────────────────────
  displayHero: {
    fontFamily:    FontFamily.extraBold,
    fontSize:      FontSize['10xl'],
    lineHeight:    FontSize['10xl'] * LineHeight.tight,
    letterSpacing: LetterSpacing.tighter,
  } as TextStyle,

  displayLarge: {
    fontFamily:    FontFamily.bold,
    fontSize:      FontSize['8xl'],
    lineHeight:    FontSize['8xl'] * LineHeight.tight,
    letterSpacing: LetterSpacing.tighter,
  } as TextStyle,

  displayMedium: {
    fontFamily:    FontFamily.bold,
    fontSize:      FontSize['7xl'],
    lineHeight:    FontSize['7xl'] * LineHeight.tight,
    letterSpacing: LetterSpacing.tight,
  } as TextStyle,

  displaySmall: {
    fontFamily:    FontFamily.bold,
    fontSize:      FontSize['6xl'],
    lineHeight:    FontSize['6xl'] * LineHeight.snug,
    letterSpacing: LetterSpacing.tight,
  } as TextStyle,

  // ─── Headings ────────────────────────────────────────────────────
  h1: {
    fontFamily:    FontFamily.bold,
    fontSize:      FontSize['5xl'],
    lineHeight:    FontSize['5xl'] * LineHeight.snug,
    letterSpacing: LetterSpacing.tight,
  } as TextStyle,

  h2: {
    fontFamily:    FontFamily.semiBold,
    fontSize:      FontSize['4xl'],
    lineHeight:    FontSize['4xl'] * LineHeight.snug,
    letterSpacing: LetterSpacing.tight,
  } as TextStyle,

  h3: {
    fontFamily:    FontFamily.semiBold,
    fontSize:      FontSize['3xl'],
    lineHeight:    FontSize['3xl'] * LineHeight.normal,
    letterSpacing: LetterSpacing.normal,
  } as TextStyle,

  h4: {
    fontFamily:    FontFamily.semiBold,
    fontSize:      FontSize['2xl'],
    lineHeight:    FontSize['2xl'] * LineHeight.normal,
    letterSpacing: LetterSpacing.normal,
  } as TextStyle,

  h5: {
    fontFamily:    FontFamily.semiBold,
    fontSize:      FontSize.xl,
    lineHeight:    FontSize.xl * LineHeight.normal,
    letterSpacing: LetterSpacing.normal,
  } as TextStyle,

  h6: {
    fontFamily:    FontFamily.medium,
    fontSize:      FontSize.lg,
    lineHeight:    FontSize.lg * LineHeight.normal,
    letterSpacing: LetterSpacing.wide,
  } as TextStyle,

  // ─── Body ────────────────────────────────────────────────────────
  bodyXL: {
    fontFamily:    FontFamily.regular,
    fontSize:      FontSize.xl,
    lineHeight:    FontSize.xl * LineHeight.relaxed,
    letterSpacing: LetterSpacing.normal,
  } as TextStyle,

  bodyLarge: {
    fontFamily:    FontFamily.regular,
    fontSize:      FontSize.lg,
    lineHeight:    FontSize.lg * LineHeight.relaxed,
    letterSpacing: LetterSpacing.normal,
  } as TextStyle,

  bodyMedium: {
    fontFamily:    FontFamily.regular,
    fontSize:      FontSize.md,
    lineHeight:    FontSize.md * LineHeight.normal,
    letterSpacing: LetterSpacing.normal,
  } as TextStyle,

  bodySmall: {
    fontFamily:    FontFamily.regular,
    fontSize:      FontSize.base,
    lineHeight:    FontSize.base * LineHeight.normal,
    letterSpacing: LetterSpacing.normal,
  } as TextStyle,

  bodyXS: {
    fontFamily:    FontFamily.regular,
    fontSize:      FontSize.sm,
    lineHeight:    FontSize.sm * LineHeight.normal,
    letterSpacing: LetterSpacing.normal,
  } as TextStyle,

  // ─── Labels ──────────────────────────────────────────────────────
  labelXL: {
    fontFamily:    FontFamily.medium,
    fontSize:      FontSize.lg,
    lineHeight:    FontSize.lg * LineHeight.normal,
    letterSpacing: LetterSpacing.wide,
  } as TextStyle,

  labelLarge: {
    fontFamily:    FontFamily.medium,
    fontSize:      FontSize.md,
    lineHeight:    FontSize.md * LineHeight.normal,
    letterSpacing: LetterSpacing.wide,
  } as TextStyle,

  labelMedium: {
    fontFamily:    FontFamily.medium,
    fontSize:      FontSize.base,
    lineHeight:    FontSize.base * LineHeight.normal,
    letterSpacing: LetterSpacing.wide,
  } as TextStyle,

  labelSmall: {
    fontFamily:    FontFamily.medium,
    fontSize:      FontSize.sm,
    lineHeight:    FontSize.sm * LineHeight.normal,
    letterSpacing: LetterSpacing.wider,
  } as TextStyle,

  labelXS: {
    fontFamily:    FontFamily.semiBold,
    fontSize:      FontSize.xs,
    lineHeight:    FontSize.xs * LineHeight.normal,
    letterSpacing: LetterSpacing.widest,
    textTransform: 'uppercase' as const,
  } as TextStyle,

  // ─── Caption / Overline ──────────────────────────────────────────
  caption: {
    fontFamily:    FontFamily.regular,
    fontSize:      FontSize.xs,
    lineHeight:    FontSize.xs * LineHeight.normal,
    letterSpacing: LetterSpacing.wide,
  } as TextStyle,

  overline: {
    fontFamily:    FontFamily.semiBold,
    fontSize:      FontSize['2xs'],
    lineHeight:    FontSize['2xs'] * LineHeight.normal,
    letterSpacing: LetterSpacing.widest,
    textTransform: 'uppercase' as const,
  } as TextStyle,

  // ─── Numeric / Data ──────────────────────────────────────────────
  numericLarge: {
    fontFamily:  FontFamily.bold,
    fontSize:    FontSize['6xl'],
    lineHeight:  FontSize['6xl'] * LineHeight.tight,
    letterSpacing: LetterSpacing.tighter,
    fontVariant: ['tabular-nums'] as TextStyle['fontVariant'],
  } as TextStyle,

  numericMedium: {
    fontFamily:  FontFamily.semiBold,
    fontSize:    FontSize['4xl'],
    lineHeight:  FontSize['4xl'] * LineHeight.tight,
    fontVariant: ['tabular-nums'] as TextStyle['fontVariant'],
  } as TextStyle,

  numericSmall: {
    fontFamily:  FontFamily.medium,
    fontSize:    FontSize.xl,
    lineHeight:  FontSize.xl * LineHeight.tight,
    fontVariant: ['tabular-nums'] as TextStyle['fontVariant'],
  } as TextStyle,

  // ─── Mono / Code ─────────────────────────────────────────────────
  mono: {
    fontFamily:    FontFamily.mono,
    fontSize:      FontSize.sm,
    lineHeight:    FontSize.sm * LineHeight.normal,
    letterSpacing: LetterSpacing.wide,
  } as TextStyle,

  // ─── Button Labels ───────────────────────────────────────────────
  buttonLarge: {
    fontFamily:    FontFamily.semiBold,
    fontSize:      FontSize.lg,
    lineHeight:    FontSize.lg * LineHeight.normal,
    letterSpacing: LetterSpacing.wide,
  } as TextStyle,

  buttonMedium: {
    fontFamily:    FontFamily.semiBold,
    fontSize:      FontSize.md,
    lineHeight:    FontSize.md * LineHeight.normal,
    letterSpacing: LetterSpacing.wide,
  } as TextStyle,

  buttonSmall: {
    fontFamily:    FontFamily.semiBold,
    fontSize:      FontSize.sm,
    lineHeight:    FontSize.sm * LineHeight.normal,
    letterSpacing: LetterSpacing.wider,
  } as TextStyle,

  // ─── Navigation ──────────────────────────────────────────────────
  tabLabel: {
    fontFamily:    FontFamily.medium,
    fontSize:      FontSize.xs,
    lineHeight:    FontSize.xs * LineHeight.normal,
    letterSpacing: LetterSpacing.wide,
  } as TextStyle,

  navTitle: {
    fontFamily:    FontFamily.semiBold,
    fontSize:      FontSize.lg,
    lineHeight:    FontSize.lg * LineHeight.normal,
    letterSpacing: LetterSpacing.normal,
  } as TextStyle,
} as const;

export type TypographyPreset = keyof typeof TextStyle_Presets;
