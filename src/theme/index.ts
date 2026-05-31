export { Colors }                                                      from './colors';
export { FontFamily, FontSize, LineHeight, LetterSpacing, TextStyle_Presets } from './typography';
export { Spacing, SemanticSpacing, Radius, ZIndex }                    from './spacing';
export { Shadows }                                                     from './shadows';
export { AnimationDuration, AnimationEasing, SpringConfig }            from './animations';

import { Colors }                                                      from './colors';
import { FontFamily, FontSize, TextStyle_Presets }                     from './typography';
import { Spacing, SemanticSpacing, Radius, ZIndex }                    from './spacing';
import { Shadows }                                                     from './shadows';
import { AnimationDuration, AnimationEasing, SpringConfig }            from './animations';

export const Theme = {
  colors:     Colors,
  fontFamily: FontFamily,
  fontSize:   FontSize,
  text:       TextStyle_Presets,
  spacing:    Spacing,
  semantic:   SemanticSpacing,
  radius:     Radius,
  zIndex:     ZIndex,
  shadows:    Shadows,
  animation: {
    duration: AnimationDuration,
    easing:   AnimationEasing,
    spring:   SpringConfig,
  },
} as const;

export type AppTheme = typeof Theme;
