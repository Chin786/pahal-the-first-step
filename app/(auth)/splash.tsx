/**
 * PAHAL Splash Screen
 * Animated logo entrance → auto-redirects:
 *   • Returning user (hydrated store) → role home
 *   • First-time user → onboarding
 *   • Logged-out user → login
 */
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Dimensions, Animated } from 'react-native';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { useAuthStore }     from '@/store/auth.store';
import { ROLE_HOME_ROUTES } from '@/constants/roles.constants';
import { ROUTES }           from '@/constants/routes.constants';
import { Colors }           from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';

const { width } = Dimensions.get('window');
const ONBOARDING_KEY = 'pahal_onboarding_done';

export default function SplashScreen() {
  const { isAuthenticated, user, isInitialized } = useAuthStore();

  // Animation values
  const logoScale   = useRef(new Animated.Value(0)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const ringScale1  = useRef(new Animated.Value(0.4)).current;
  const ringScale2  = useRef(new Animated.Value(0.4)).current;
  const ringOpacity = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    // ── Entrance animations ──
    Animated.parallel([
      Animated.spring(logoScale,   { toValue: 1,   useNativeDriver: true, damping: 14, stiffness: 100 }),
      Animated.timing(logoOpacity, { toValue: 1,   duration: 500, useNativeDriver: true }),
    ]).start();

    Animated.sequence([
      Animated.delay(300),
      Animated.timing(textOpacity, { toValue: 1, duration: 600, useNativeDriver: true }),
    ]).start();

    // Pulsing rings
    const pulseLoop = Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(ringScale1,  { toValue: 1.6, duration: 1200, useNativeDriver: true }),
          Animated.timing(ringScale1,  { toValue: 0.4, duration: 0,    useNativeDriver: true }),
        ]),
        Animated.sequence([
          Animated.timing(ringOpacity, { toValue: 0,   duration: 1200, useNativeDriver: true }),
          Animated.timing(ringOpacity, { toValue: 0.8, duration: 0,    useNativeDriver: true }),
        ]),
      ]),
    );
    pulseLoop.start();

    // Second ring offset
    const ring2Loop = Animated.loop(
      Animated.sequence([
        Animated.delay(600),
        Animated.timing(ringScale2, { toValue: 1.6, duration: 1200, useNativeDriver: true }),
        Animated.timing(ringScale2, { toValue: 0.4, duration: 0,    useNativeDriver: true }),
      ]),
    );
    ring2Loop.start();

    // ── Navigate after 2.5s ──
    const timer = setTimeout(async () => {
      if (!isInitialized) return; // wait for hydration

      if (isAuthenticated && user?.role) {
        router.replace(ROLE_HOME_ROUTES[user.role] as any);
        return;
      }

      // Check if user has seen onboarding
      const done = await AsyncStorage.getItem(ONBOARDING_KEY);
      if (done) {
        router.replace(ROUTES.AUTH_LOGIN as any);
      } else {
        router.replace(ROUTES.AUTH_ONBOARDING as any);
      }
    }, 2500);

    return () => {
      clearTimeout(timer);
      pulseLoop.stop();
      ring2Loop.stop();
    };
  }, [isInitialized, isAuthenticated, user]);

  return (
    <View style={styles.root}>
      {/* Pulsing rings */}
      <Animated.View style={[styles.ring, { transform: [{ scale: ringScale1 }], opacity: ringOpacity }]} />
      <Animated.View style={[styles.ring, styles.ring2, { transform: [{ scale: ringScale2 }], opacity: Animated.multiply(ringOpacity, 0.5) }]} />

      {/* Logo */}
      <Animated.View style={[styles.logoWrap, { transform: [{ scale: logoScale }], opacity: logoOpacity }]}>
        <View style={styles.logoBg}>
          <Text style={styles.logoEmoji}>🚨</Text>
        </View>
      </Animated.View>

      {/* Text */}
      <Animated.View style={[styles.textWrap, { opacity: textOpacity }]}>
        <Text style={styles.appName}>PAHAL</Text>
        <Text style={styles.tagline}>People's Aid & Help Alert Line</Text>
      </Animated.View>

      {/* Version */}
      <Animated.Text style={[styles.version, { opacity: textOpacity }]}>
        v1.0.0 • AI-Powered Emergency Response
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.surface.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 2,
    borderColor: Colors.emergency[600],
  },
  ring2: {
    width: 320,
    height: 320,
    borderRadius: 160,
  },
  logoWrap: { marginBottom: 28 },
  logoBg: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: Colors.state.emergencyBg,
    borderWidth: 2,
    borderColor: Colors.emergency[600],
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoEmoji: { fontSize: 52 },
  textWrap:  { alignItems: 'center', marginBottom: 16 },
  appName:   { ...TextStyle_Presets.displayMedium, color: Colors.white, letterSpacing: 8 },
  tagline:   { ...TextStyle_Presets.caption, color: Colors.text.disabled, marginTop: 6, letterSpacing: 1.5 },
  version:   {
    position: 'absolute',
    bottom: 48,
    ...TextStyle_Presets.overline,
    color: Colors.text.disabled,
    fontSize: 10,
    letterSpacing: 1,
  },
});
