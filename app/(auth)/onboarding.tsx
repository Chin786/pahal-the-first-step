/**
 * PAHAL Onboarding Screen
 * 3-slide carousel explaining the app before login.
 * Stores completion flag so it's shown only once.
 */
import React, { useRef, useState } from 'react';
import {
  View, Text, StyleSheet, Dimensions, TouchableOpacity,
  FlatList, Animated, NativeSyntheticEvent, NativeScrollEvent,
} from 'react-native';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { Colors }             from '@/theme/colors';
import { TextStyle_Presets }  from '@/theme/typography';
import { Spacing, Radius }    from '@/theme/spacing';
import { ROUTES }             from '@/constants/routes.constants';

const { width } = Dimensions.get('window');
const ONBOARDING_KEY = 'pahal_onboarding_done';

const SLIDES = [
  {
    id: '1',
    emoji:    '🚨',
    title:    'Emergency at Your\nFingertips',
    subtitle: 'Trigger SOS in one tap. Your location is shared instantly with nearby responders and authorities.',
    color:    Colors.emergency[500],
    bg:       Colors.state.emergencyBg,
  },
  {
    id: '2',
    emoji:    '🤝',
    title:    'Community\nResponse Network',
    subtitle: 'Volunteers, NGOs, and first responders coordinate in real-time to reach you faster than ever.',
    color:    Colors.primary[400],
    bg:       Colors.state.primaryBg,
  },
  {
    id: '3',
    emoji:    '🛡️',
    title:    'AI-Powered\nSafety Intelligence',
    subtitle: 'Our AI triages incidents, prioritizes critical cases, and sends verified alerts to the right people.',
    color:    Colors.success[500],
    bg:       Colors.state.successBg,
  },
];

async function markOnboardingDone() {
  await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
}

export default function OnboardingScreen() {
  const [activeIndex, setActiveIndex] = useState(0);
  const listRef = useRef<FlatList>(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  const isLast = activeIndex === SLIDES.length - 1;

  function handleScroll(e: NativeSyntheticEvent<NativeScrollEvent>) {
    const idx = Math.round(e.nativeEvent.contentOffset.x / width);
    setActiveIndex(idx);
  }

  async function handleNext() {
    if (!isLast) {
      const nextIdx = activeIndex + 1;
      listRef.current?.scrollToIndex({ index: nextIdx, animated: true });
      setActiveIndex(nextIdx);
    } else {
      await markOnboardingDone();
      router.replace(ROUTES.AUTH_LOGIN as any);
    }
  }

  async function handleSkip() {
    await markOnboardingDone();
    router.replace(ROUTES.AUTH_LOGIN as any);
  }

  return (
    <View style={styles.root}>
      {/* Skip */}
      <TouchableOpacity style={styles.skipBtn} onPress={handleSkip} testID="onboarding-skip">
        <Text style={styles.skipText}>Skip</Text>
      </TouchableOpacity>

      {/* Slides */}
      <FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={(s) => s.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: false, listener: handleScroll },
        )}
        renderItem={({ item }) => (
          <View style={[styles.slide]} testID={`onboarding-slide-${item.id}`}>
            {/* Hero */}
            <View style={[styles.heroWrap, { backgroundColor: item.bg }]}>
              <Text style={styles.heroEmoji}>{item.emoji}</Text>
            </View>

            {/* Text */}
            <Text style={[styles.slideTitle, { color: item.color }]}>
              {item.title}
            </Text>
            <Text style={styles.slideSubtitle}>{item.subtitle}</Text>
          </View>
        )}
      />

      {/* Dots */}
      <View style={styles.dotsRow}>
        {SLIDES.map((_, i) => {
          const inputRange = [(i - 1) * width, i * width, (i + 1) * width];
          const dotWidth = scrollX.interpolate({
            inputRange, outputRange: [8, 24, 8], extrapolate: 'clamp',
          });
          const opacity = scrollX.interpolate({
            inputRange, outputRange: [0.4, 1, 0.4], extrapolate: 'clamp',
          });
          return (
            <Animated.View
              key={i}
              style={[styles.dot, { width: dotWidth, opacity,
                backgroundColor: SLIDES[activeIndex]?.color ?? Colors.primary[400],
              }]}
            />
          );
        })}
      </View>

      {/* CTA */}
      <View style={styles.ctaWrap}>
        <TouchableOpacity
          style={[styles.nextBtn, { backgroundColor: SLIDES[activeIndex]?.color ?? Colors.primary[500] }]}
          onPress={handleNext}
          activeOpacity={0.85}
          testID="onboarding-next"
        >
          <Text style={styles.nextBtnText}>{isLast ? 'Get Started →' : 'Next →'}</Text>
        </TouchableOpacity>

        {!isLast && (
          <TouchableOpacity onPress={handleSkip}>
            <Text style={styles.loginHint}>
              Already have an account?{' '}
              <Text style={styles.loginLink}>Sign in</Text>
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.surface.bg,
  },
  skipBtn: {
    position: 'absolute',
    top: 56,
    right: 24,
    zIndex: 10,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface.raised,
    borderWidth: 1,
    borderColor: Colors.surface.border,
  },
  skipText: { ...TextStyle_Presets.labelSmall, color: Colors.text.secondary },

  slide: {
    width,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 36,
    paddingTop: 100,
  },
  heroWrap: {
    width: 160,
    height: 160,
    borderRadius: 80,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 48,
  },
  heroEmoji:      { fontSize: 72 },
  slideTitle:     { ...TextStyle_Presets.displaySmall, textAlign: 'center', marginBottom: 20, lineHeight: 42 },
  slideSubtitle:  { ...TextStyle_Presets.bodyMedium, color: Colors.text.secondary, textAlign: 'center', lineHeight: 24 },

  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingBottom: 28,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },

  ctaWrap: {
    paddingHorizontal: 24,
    paddingBottom: 52,
    gap: 14,
    alignItems: 'center',
  },
  nextBtn: {
    width: '100%',
    height: 54,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextBtnText: { ...TextStyle_Presets.buttonLarge, color: '#FFF' },
  loginHint:   { ...TextStyle_Presets.caption, color: Colors.text.disabled },
  loginLink:   { color: Colors.primary[400], fontWeight: '600' },
});
