import React from 'react';
import {
  View, TouchableOpacity,
  StyleSheet, ViewStyle, StyleProp,
} from 'react-native';
import Animated, {
  useAnimatedStyle, useSharedValue, withSpring,
} from 'react-native-reanimated';
import { Colors } from '@/theme/colors';
import { Radius, SemanticSpacing, Shadows } from '@/theme/spacing';

export type CardVariant = 'default' | 'elevated' | 'outlined' | 'emergency' | 'success' | 'ai';

export interface CardProps {
  children:    React.ReactNode;
  variant?:    CardVariant;
  onPress?:    () => void;
  style?:      StyleProp<ViewStyle>;
  padding?:    'none' | 'sm' | 'md' | 'lg';
  header?:     React.ReactNode;
  footer?:     React.ReactNode;
  accessibilityLabel?: string;
  testID?:     string;
}

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export const Card = React.memo(function Card({
  children,
  variant  = 'default',
  onPress,
  style,
  padding  = 'md',
  header,
  footer,
  accessibilityLabel,
  testID,
}: CardProps) {
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const containerStyle = [styles.base, styles[`variant_${variant}`], style];
  const contentStyle   = padding !== 'none' ? styles[`padding_${padding}`] : undefined;

  if (onPress) {
    return (
      <AnimatedTouchable
        onPress={onPress}
        onPressIn={() => { scale.value = withSpring(0.98, { damping: 20, stiffness: 300 }); }}
        onPressOut={() => { scale.value = withSpring(1,    { damping: 20, stiffness: 300 }); }}
        activeOpacity={1}
        style={[animStyle, containerStyle]}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        testID={testID}
      >
        {header && <View style={styles.header}>{header}</View>}
        <View style={contentStyle}>{children}</View>
        {footer && <View style={styles.footer}>{footer}</View>}
      </AnimatedTouchable>
    );
  }

  return (
    <View style={containerStyle} testID={testID} accessibilityLabel={accessibilityLabel}>
      {header && <View style={styles.header}>{header}</View>}
      <View style={contentStyle}>{children}</View>
      {footer && <View style={styles.footer}>{footer}</View>}
    </View>
  );
});

const styles = StyleSheet.create({
  base: {
    borderRadius: Radius.xl,
    overflow:     'hidden',
  },

  variant_default: {
    backgroundColor: Colors.surface.base,
    borderWidth:     1,
    borderColor:     Colors.surface.border,
    ...Shadows.sm,
  },
  variant_elevated: {
    backgroundColor: Colors.surface.raised,
    ...Shadows.md,
  },
  variant_outlined: {
    backgroundColor: 'transparent',
    borderWidth:     1.5,
    borderColor:     Colors.surface.borderMuted,
  },
  variant_emergency: {
    backgroundColor: Colors.state.emergencyBg,
    borderWidth:     1,
    borderColor:     Colors.emergency[700],
    ...Shadows.emergency,
  },
  variant_success: {
    backgroundColor: Colors.state.successBg,
    borderWidth:     1,
    borderColor:     Colors.success[700],
  },
  variant_ai: {
    backgroundColor: Colors.state.aiBg,
    borderWidth:     1,
    borderColor:     Colors.ai[700],
    ...Shadows.ai,
  },

  padding_sm: { padding: SemanticSpacing.insetSM },
  padding_md: { padding: SemanticSpacing.insetLG },
  padding_lg: { padding: SemanticSpacing.insetXL },

  header: {
    paddingHorizontal: SemanticSpacing.insetLG,
    paddingVertical:   SemanticSpacing.insetSM,
    borderBottomWidth: 1,
    borderBottomColor: Colors.surface.divider,
  },
  footer: {
    paddingHorizontal: SemanticSpacing.insetLG,
    paddingVertical:   SemanticSpacing.insetSM,
    borderTopWidth:    1,
    borderTopColor:    Colors.surface.divider,
  },
});
