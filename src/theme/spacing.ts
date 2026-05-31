/**
 * PAHAL Spacing System
 * Base unit: 4px — all spacing is multiples of 4
 */
export const Spacing = {
  // ─── Base scale ─────────────────────────────────────────────────
  0:    0,
  px:   1,
  0.5:  2,
  1:    4,
  1.5:  6,
  2:    8,
  2.5:  10,
  3:    12,
  3.5:  14,
  4:    16,
  5:    20,
  6:    24,
  7:    28,
  8:    32,
  9:    36,
  10:   40,
  11:   44,
  12:   48,
  14:   56,
  16:   64,
  18:   72,
  20:   80,
  24:   96,
  28:   112,
  32:   128,
  36:   144,
  40:   160,
  44:   176,
  48:   192,
  52:   208,
  56:   224,
  60:   240,
  64:   256,
  72:   288,
  80:   320,
  96:   384,
} as const;

/** Named semantic spacing aliases */
export const SemanticSpacing = {
  // Component internal padding
  insetXS:  8,    // chip, badge
  insetSM:  12,   // small button
  insetMD:  16,   // button, input
  insetLG:  20,   // card, panel
  insetXL:  24,   // modal, screen

  // Between elements (gaps)
  gapXS:    4,
  gapSM:    8,
  gapMD:    12,
  gapLG:    16,
  gapXL:    24,
  gap2XL:   32,

  // Screen / layout
  screenPadH:  16,  // horizontal screen padding
  screenPadV:  20,  // vertical screen padding
  sectionGap:  32,  // between major sections

  // Touch targets (min 44pt for accessibility)
  touchTarget: 44,
  buttonSM:    32,
  buttonMD:    44,
  buttonLG:    52,

  // Navigation
  tabBarHeight: 60,
  headerHeight: 56,
} as const;

/** Border radius system */
export const Radius = {
  none:  0,
  xs:    4,
  sm:    6,
  md:    8,
  lg:    12,
  xl:    16,
  '2xl': 20,
  '3xl': 24,
  '4xl': 32,
  full:  9999,
} as const;

/** Z-index layering */
export const ZIndex = {
  base:         0,
  raised:       10,
  dropdown:     100,
  sticky:       200,
  bottomSheet:  300,
  overlay:      400,
  modal:        500,
  notification: 600,
  toast:        700,
  sos:          9999,
} as const;

export type RadiusKey  = keyof typeof Radius;
export type SpacingKey = keyof typeof Spacing;
