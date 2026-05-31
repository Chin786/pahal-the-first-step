import React, { useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Dimensions, StatusBar,
} from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle,
  withTiming, withDelay, withSpring, withSequence, withRepeat,
  interpolate,
} from 'react-native-reanimated';
import { router } from 'expo-router';
import { Colors } from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { SemanticSpacing } from '@/theme/spacing';

const { width, height } = Dimensions.get('window');

export default function WelcomeScreen() {
  const logoScale    = useSharedValue(0);
  const logoOpacity  = useSharedValue(0);
  const titleOpacity = useSharedValue(0);
  const titleY       = useSharedValue(30);
  const tagOpacity   = useSharedValue(0);
  const btnOpacity   = useSharedValue(0);
  const pulse        = useSharedValue(1);

  useEffect(() => {
    // Logo entrance
    logoScale.value   = withDelay(200, withSpring(1, { damping: 14, stiffness: 100 }));
    logoOpacity.value = withDelay(200, withTiming(1, { duration: 600 }));
    // Title
    titleOpacity.value = withDelay(700, withTiming(1, { duration: 500 }));
    titleY.value       = withDelay(700, withSpring(0, { damping: 18 }));
    // Tagline
    tagOpacity.value = withDelay(1100, withTiming(1, { duration: 500 }));
    // Button
    btnOpacity.value = withDelay(1500, withTiming(1, { duration: 400 }));
    // Pulse ring
    pulse.value = withDelay(800, withRepeat(
      withSequence(
        withTiming(1.15, { duration: 1200 }),
        withTiming(1.0,  { duration: 1200 }),
      ),
      -1, false,
    ));
  }, []);

  const logoStyle  = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value }],
    opacity: logoOpacity.value,
  }));
  const ringStyle  = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
    opacity: interpolate(pulse.value, [1, 1.15], [0.3, 0]),
  }));
  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
    transform: [{ translateY: titleY.value }],
  }));
  const tagStyle   = useAnimatedStyle(() => ({ opacity: tagOpacity.value }));
  const btnStyle   = useAnimatedStyle(() => ({ opacity: btnOpacity.value }));

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.surface.bg} />

      {/* Background rings */}
      <Animated.View style={[styles.ring, styles.ring1, ringStyle]} />
      <Animated.View style={[styles.ring, styles.ring2, ringStyle]} />

      {/* Logo */}
      <Animated.View style={[styles.logoWrap, logoStyle]}>
        <View style={styles.logoBg}>
          <Text style={styles.logoEmoji}>{'\uD83D\uDEA8'}</Text>
        </View>
      </Animated.View>

      {/* Text */}
      <Animated.View style={[styles.textGroup, titleStyle]}>
        <Text style={styles.appName}>PAHAL</Text>
        <Text style={styles.appFull}>People's Aid &amp; Help Alert Line</Text>
      </Animated.View>

      <Animated.View style={[styles.tagWrap, tagStyle]}>
        <Text style={styles.tagline}>
          Emergency assistance and civic coordination{'\n'}powered by AI — for every citizen.
        </Text>
      </Animated.View>

      {/* CTA */}
      <Animated.View style={[styles.btnWrap, btnStyle]}>
        <TouchableOpacity
          style={styles.btn}
          onPress={() => router.push('/(auth)/login')}
          activeOpacity={0.85}
          testID="welcome-get-started"
        >
          <Text style={styles.btnText}>Get Started</Text>
        </TouchableOpacity>
        <Text style={styles.hint}>Protecting communities since 2024</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.surface.bg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SemanticSpacing.screenPadH,
  },
  ring1: { width: 300, height: 300, borderRadius: 150 },
  ring2: { width: 420, height: 420, borderRadius: 210, position: 'absolute' },
  ring: {
    position: 'absolute',
    borderWidth: 1.5,
    borderColor: Colors.emergency[600],
  },
  logoWrap: { marginBottom: 32 },
  logoBg: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.state.emergencyBg,
    borderWidth: 2,
    borderColor: Colors.emergency[600],
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoEmoji: { fontSize: 48 },
  textGroup: { alignItems: 'center', marginBottom: 16 },
  appName:   { ...TextStyle_Presets.displayLarge, color: Colors.white, letterSpacing: 6 },
  appFull:   { ...TextStyle_Presets.labelSmall, color: Colors.text.tertiary, marginTop: 4, letterSpacing: 2 },
  tagWrap:   { paddingHorizontal: 24, marginBottom: 60 },
  tagline:   { ...TextStyle_Presets.bodyMedium, color: Colors.text.secondary, textAlign: 'center', lineHeight: 22 },
  btnWrap:   { width: '100%', alignItems: 'center', gap: 14, position: 'absolute', bottom: 60, left: 0, right: 0, paddingHorizontal: 24 },
  btn: {
    width: '100%',
    height: 54,
    backgroundColor: Colors.emergency[600],
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: { ...TextStyle_Presets.buttonLarge, color: Colors.white },
  hint:    { ...TextStyle_Presets.caption, color: Colors.text.disabled },
});
