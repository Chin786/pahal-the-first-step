import React, { useCallback } from 'react';
import {
  TouchableOpacity,
  Text,
  View,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  StyleProp,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { Colors } from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { Radius, SemanticSpacing, Shadows } from '@/theme/spacing';

export type ButtonVariant = 'primary' | 'emergency' | 'success' | 'outline' | 'ghost' | 'ai';
export type ButtonSize    = 'sm' | 'md' | 'lg';

export interface ButtonProps {
  label:        string;
  onPress:      () => void;
  variant?:     ButtonVariant;
  size?:        ButtonSize;
  loading?:     boolean;
  disabled?:    boolean;
  iconLeft?:    React.ReactNode;
  iconRight?:   React.ReactNode;
  fullWidth?:   boolean;
  style?:       StyleProp<ViewStyle>;
  labelStyle?:  StyleProp<TextStyle>;
  accessibilityLabel?: string;
  accessibilityHint?:  string;
  testID?:      string;
}

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export const Button = React.memo(function Button({
  label,
  onPress,
  variant   = 'primary',
  size      = 'md',
  loading   = false,
  disabled  = false,
  iconLeft,
  iconRight,
  fullWidth = false,
  style,
  labelStyle,
  accessibilityLabel,
  accessibilityHint,
  testID,
}: ButtonProps) {
  const scale   = useSharedValue(1);
  const opacity = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity:   opacity.value,
  }));

  const handlePressIn = useCallback(() => {
    scale.value   = withSpring(0.96, { damping: 20, stiffness: 400 });
    opacity.value = withTiming(0.85, { duration: 80 });
  }, [scale, opacity]);

  const handlePressOut = useCallback(() => {
    scale.value   = withSpring(1, { damping: 20, stiffness: 400 });
    opacity.value = withTiming(1, { duration: 120 });
  }, [scale, opacity]);

  const isDisabled = disabled || loading;

  const containerStyle = [
    styles.base,
    styles[`size_${size}`],
    styles[`variant_${variant}`],
    fullWidth && styles.fullWidth,
    isDisabled && styles.disabled,
    style,
  ];

  const textStyle = [
    styles.label,
    styles[`labelSize_${size}`],
    styles[`labelVariant_${variant}`],
    isDisabled && styles.labelDisabled,
    labelStyle,
  ];

  return (
    <AnimatedTouchable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={isDisabled}
      activeOpacity={1}
      style={[animStyle, containerStyle]}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      testID={testID}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'outline' || variant === 'ghost'
            ? Colors.primary[600]
            : Colors.white}
        />
      ) : (
        <View style={styles.content}>
          {iconLeft && <View style={styles.iconLeft}>{iconLeft}</View>}
          <Text style={textStyle} numberOfLines={1}>{label}</Text>
          {iconRight && <View style={styles.iconRight}>{iconRight}</View>}
        </View>
      )}
    </AnimatedTouchable>
  );
});

const styles = StyleSheet.create({
  base: {
    borderRadius:   Radius.lg,
    alignItems:     'center',
    justifyContent: 'center',
    flexDirection:  'row',
    ...Shadows.sm,
  },
  fullWidth: { alignSelf: 'stretch' },

  // --- Sizes ---
  size_sm: { height: SemanticSpacing.buttonSM, paddingHorizontal: 14, minWidth: 80  },
  size_md: { height: SemanticSpacing.buttonMD, paddingHorizontal: 20, minWidth: 120 },
  size_lg: { height: SemanticSpacing.buttonLG, paddingHorizontal: 28, minWidth: 160 },

  // --- Variants ---
  variant_primary:   { backgroundColor: Colors.primary[600], ...Shadows.primary },
  variant_emergency: { backgroundColor: Colors.emergency[500], ...Shadows.emergency },
  variant_success:   { backgroundColor: Colors.success[500], ...Shadows.success },
  variant_ai:        { backgroundColor: Colors.ai[600], ...Shadows.ai },
  variant_outline: {
    backgroundColor: 'transparent',
    borderWidth:     1.5,
    borderColor:     Colors.primary[600],
  },
  variant_ghost: {
    backgroundColor: Colors.state.primaryBg,
  },
  disabled: {
    backgroundColor: Colors.state.disabledBg,
    shadowOpacity:   0,
    elevation:       0,
  },

  // --- Labels ---
  label: {
    ...TextStyle_Presets.buttonMedium,
    color: Colors.white,
  },
  labelSize_sm: { ...TextStyle_Presets.buttonSmall },
  labelSize_md: { ...TextStyle_Presets.buttonMedium },
  labelSize_lg: { ...TextStyle_Presets.buttonLarge },

  labelVariant_primary:   { color: Colors.white },
  labelVariant_emergency: { color: Colors.white },
  labelVariant_success:   { color: Colors.white },
  labelVariant_ai:        { color: Colors.white },
  labelVariant_outline:   { color: Colors.primary[400] },
  labelVariant_ghost:     { color: Colors.primary[400] },

  labelDisabled: { color: Colors.text.disabled },

  // --- Icon spacing ---
  content:   { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconLeft:  { marginRight: 2 },
  iconRight: { marginLeft: 2 },
});