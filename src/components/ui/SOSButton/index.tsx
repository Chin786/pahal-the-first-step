import React, { useCallback, useEffect } from 'react';
import {
  View, Text, TouchableOpacity,
  StyleSheet, Vibration, AccessibilityInfo,
} from 'react-native';
import Animated, {
  useAnimatedStyle, useSharedValue,
  withRepeat, withSequence, withTiming,
  withSpring, cancelAnimation, Easing,
} from 'react-native-reanimated';
import { Colors } from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { Radius, Shadows } from '@/theme/spacing';

export interface SOSButtonProps {
  onTrigger:   () => void;
  countdown?:  number;   // seconds to show before firing
  isActive?:   boolean;
  onCancel?:   () => void;
  disabled?:   boolean;
  size?:       'md' | 'lg';
  testID?:     string;
}

export const SOSButton = React.memo(function SOSButton({
  onTrigger,
  countdown  = 3,
  isActive   = false,
  onCancel,
  disabled   = false,
  size       = 'lg',
  testID,
}: SOSButtonProps) {
  const [count,    setCount]   = React.useState(countdown);
  const [pressing, setPressing] = React.useState(false);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  // Ring pulse animation
  const ring1 = useSharedValue(1);
  const ring2 = useSharedValue(1);
  const ring1Opacity = useSharedValue(0.6);
  const ring2Opacity = useSharedValue(0.4);

  // Button scale
  const btnScale = useSharedValue(1);

  useEffect(() => {
    if (isActive) {
      // Start pulsing rings
      ring1.value = withRepeat(
        withTiming(1.5, { duration: 1200, easing: Easing.out(Easing.ease) }), -1, false,
      );
      ring2.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 0 }),
          withTiming(1.8, { duration: 1600, easing: Easing.out(Easing.ease) }),
        ), -1, false,
      );
      ring1Opacity.value = withRepeat(
        withTiming(0, { duration: 1200 }), -1, false,
      );
      ring2Opacity.value = withRepeat(
        withSequence(withTiming(0.4, { duration: 0 }), withTiming(0, { duration: 1600 })),
        -1, false,
      );
    } else {
      cancelAnimation(ring1); cancelAnimation(ring2);
      cancelAnimation(ring1Opacity); cancelAnimation(ring2Opacity);
      ring1.value = withTiming(1); ring2.value = withTiming(1);
      ring1Opacity.value = withTiming(0.6); ring2Opacity.value = withTiming(0.4);
    }
  }, [isActive]);

  const ring1Style = useAnimatedStyle(() => ({
    transform: [{ scale: ring1.value }],
    opacity:   ring1Opacity.value,
  }));
  const ring2Style = useAnimatedStyle(() => ({
    transform: [{ scale: ring2.value }],
    opacity:   ring2Opacity.value,
  }));
  const btnStyle = useAnimatedStyle(() => ({ transform: [{ scale: btnScale.value }] }));

  const SZ = size === 'lg' ? 160 : 120;
  const innerSZ = SZ * 0.7;

  const handlePressIn = useCallback(() => {
    if (disabled) return;
    setPressing(true);
    setCount(countdown);
    Vibration.vibrate([0, 50]);
    btnScale.value = withSpring(0.93, { damping: 15, stiffness: 300 });

    let c = countdown;
    const tick = () => {
      c -= 1;
      setCount(c);
      if (c <= 0) {
        Vibration.vibrate([0, 100, 50, 100]);
        onTrigger();
        setPressing(false);
      } else {
        timerRef.current = setTimeout(tick, 1000);
      }
    };
    timerRef.current = setTimeout(tick, 1000);
  }, [disabled, countdown, onTrigger, btnScale]);

  const handlePressOut = useCallback(() => {
    setPressing(false);
    setCount(countdown);
    btnScale.value = withSpring(1, { damping: 15, stiffness: 300 });
    if (timerRef.current) { clearTimeout(timerRef.current); timerRef.current = null; }
  }, [countdown, btnScale]);

  return (
    <View style={[styles.wrapper, { width: SZ, height: SZ }]} testID={testID}>
      {/* Pulse rings */}
      {isActive && (
        <>
          <Animated.View style={[
            styles.ring,
            { width: SZ, height: SZ, borderRadius: SZ / 2, borderColor: Colors.emergency[500] },
            ring1Style,
          ]} />
          <Animated.View style={[
            styles.ring,
            { width: SZ, height: SZ, borderRadius: SZ / 2, borderColor: Colors.emergency[600] },
            ring2Style,
          ]} />
        </>
      )}

      {/* Button */}
      <Animated.View style={[styles.outerBtn, { width: SZ, height: SZ, borderRadius: SZ / 2 }, btnStyle]}>
        <TouchableOpacity
          style={[
            styles.innerBtn,
            { width: innerSZ, height: innerSZ, borderRadius: innerSZ / 2 },
            disabled && styles.disabled,
          ]}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          disabled={disabled}
          delayLongPress={5000}
          accessibilityRole="button"
          accessibilityLabel={isActive ? 'SOS active' : 'Hold to send SOS emergency alert'}
          accessibilityHint="Hold this button to trigger an emergency alert"
          accessibilityState={{ disabled, busy: isActive }}
        >
          <Text style={[styles.sosLabel, size === 'md' && styles.sosLabelSm]}>SOS</Text>
          {pressing && (
            <Text style={styles.countdownText}>{count}</Text>
          )}
          {!pressing && !isActive && (
            <Text style={styles.holdText}>Hold</Text>
          )}
          {isActive && !pressing && (
            <Text style={styles.activeText}>Active</Text>
          )}
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
});

const styles = StyleSheet.create({
  wrapper: {
    alignItems:     'center',
    justifyContent: 'center',
  },
  ring: {
    position:    'absolute',
    borderWidth: 2,
    top: 0, left: 0,
  },
  outerBtn: {
    alignItems:       'center',
    justifyContent:   'center',
    backgroundColor:  Colors.state.emergencyBg,
    borderWidth:      2,
    borderColor:      Colors.emergency[700],
    ...Shadows.emergencyLg,
  },
  innerBtn: {
    alignItems:       'center',
    justifyContent:   'center',
    backgroundColor:  Colors.emergency[500],
    gap:              2,
  },
  disabled: { backgroundColor: Colors.surface.overlay },

  sosLabel:      { ...TextStyle_Presets.displaySmall,  color: Colors.white, letterSpacing: 2 },
  sosLabelSm:    { ...TextStyle_Presets.h2,             color: Colors.white, letterSpacing: 2 },
  countdownText: { ...TextStyle_Presets.numericSmall,   color: Colors.white },
  holdText:      { ...TextStyle_Presets.caption,         color: 'rgba(255,255,255,0.7)' },
  activeText:    { ...TextStyle_Presets.caption,         color: Colors.emergency[200], fontWeight: '600' },
});
