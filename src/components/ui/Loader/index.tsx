import React, { useEffect } from 'react';
import {
  View, Text, StyleSheet,
  ActivityIndicator, ViewStyle, StyleProp,
} from 'react-native';
import Animated, {
  useAnimatedStyle, useSharedValue,
  withRepeat, withTiming, withSequence,
  interpolate, Easing,
} from 'react-native-reanimated';
import { Colors } from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { Radius } from '@/theme/spacing';

export type LoaderVariant = 'spinner' | 'pulse' | 'skeleton' | 'bar';
export type LoaderColor   = 'primary' | 'emergency' | 'success' | 'white';

export interface LoaderProps {
  variant?:  LoaderVariant;
  color?:    LoaderColor;
  size?:     'sm' | 'md' | 'lg';
  label?:    string;
  width?:    number | string;
  height?:   number;
  progress?: number; // 0-100 for bar variant
  style?:    StyleProp<ViewStyle>;
  testID?:   string;
}

const COLOR_MAP: Record<LoaderColor, string> = {
  primary:   Colors.primary[500],
  emergency: Colors.emergency[500],
  success:   Colors.success[500],
  white:     Colors.white,
};

/** Shimmer skeleton placeholder */
export const Skeleton = React.memo(function Skeleton({
  width  = '100%',
  height = 16,
  style,
  testID,
}: {
  width?: number | string;
  height?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}) {
  const shimmer = useSharedValue(0);

  useEffect(() => {
    shimmer.value = withRepeat(
      withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
  }, [shimmer]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: interpolate(shimmer.value, [0, 0.5, 1], [0.4, 0.8, 0.4]),
  }));

  return (
    <Animated.View
      style={[styles.skeleton, { width: width as number, height }, animStyle, style]}
      testID={testID}
      accessibilityLabel="Loading"
      accessibilityRole="progressbar"
    />
  );
});

/** Animated progress bar */
export const ProgressBar = React.memo(function ProgressBar({
  progress = 0,
  color    = 'primary',
  style,
}: {
  progress?: number;
  color?: LoaderColor;
  style?: StyleProp<ViewStyle>;
}) {
  const barWidth = useSharedValue(0);

  useEffect(() => {
    barWidth.value = withTiming(
      Math.min(Math.max(progress, 0), 100),
      { duration: 400 },
    );
  }, [progress, barWidth]);

  const barStyle = useAnimatedStyle(() => ({
    width: `${barWidth.value}%` as unknown as number,
  }));

  return (
    <View style={[styles.progressTrack, style]}>
      <Animated.View
        style={[styles.progressBar, { backgroundColor: COLOR_MAP[color] }, barStyle]}
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: 100, now: progress }}
      />
    </View>
  );
});

/** Main Loader component */
export const Loader = React.memo(function Loader({
  variant  = 'spinner',
  color    = 'primary',
  size     = 'md',
  label,
  width,
  height,
  progress,
  style,
  testID,
}: LoaderProps) {
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (variant === 'pulse') {
      pulse.value = withRepeat(
        withSequence(
          withTiming(0.6, { duration: 700 }),
          withTiming(1.0, { duration: 700 }),
        ),
        -1,
        false,
      );
    }
  }, [variant, pulse]);

  const pulseStyle = useAnimatedStyle(() => ({ opacity: pulse.value }));

  const spinnerSize = size === 'lg' ? 'large' : 'small';

  if (variant === 'skeleton') {
    return <Skeleton width={width} height={height} style={style} testID={testID} />;
  }

  if (variant === 'bar') {
    return <ProgressBar progress={progress} color={color} style={style} />;
  }

  return (
    <View style={[styles.wrapper, style]} testID={testID}>
      {variant === 'spinner' && (
        <ActivityIndicator
          size={spinnerSize}
          color={COLOR_MAP[color]}
          accessibilityLabel={label ?? 'Loading'}
          accessibilityRole="progressbar"
        />
      )}
      {variant === 'pulse' && (
        <Animated.View
          style={[
            styles.pulseCircle,
            styles[`pulseSize_${size}`],
            { backgroundColor: COLOR_MAP[color] },
            pulseStyle,
          ]}
          accessibilityLabel={label ?? 'Loading'}
          accessibilityRole="progressbar"
        />
      )}
      {label && <Text style={styles.label}>{label}</Text>}
    </View>
  );
});

const styles = StyleSheet.create({
  wrapper: { alignItems: 'center', gap: 10 },

  skeleton: {
    backgroundColor: Colors.surface.raised,
    borderRadius:    Radius.md,
    overflow:        'hidden',
  },

  progressTrack: {
    height:          4,
    backgroundColor: Colors.surface.overlay,
    borderRadius:    Radius.full,
    overflow:        'hidden',
  },
  progressBar: {
    height:       '100%',
    borderRadius: Radius.full,
  },

  pulseCircle:    { borderRadius: Radius.full },
  pulseSize_sm:   { width: 12, height: 12 },
  pulseSize_md:   { width: 20, height: 20 },
  pulseSize_lg:   { width: 32, height: 32 },

  label: { ...TextStyle_Presets.labelSmall, color: Colors.text.tertiary },
});
