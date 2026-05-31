import React, { useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle,
  withRepeat, withSequence, withTiming, withSpring,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '@/theme';
import { useVoiceTrigger } from '@/hooks/useVoiceTrigger';

const C = Colors;

interface VoiceTriggerScreenProps {
  onDetected: (keyword: string) => void;
  onManual:   () => void;
  onDismiss:  () => void;
}

export default function VoiceTriggerScreen({ onDetected, onManual, onDismiss }: VoiceTriggerScreenProps) {
  const { listeningState, detectedKeyword, confidence, amplitudes, startListening, stopListening } =
    useVoiceTrigger((kw) => onDetected(kw));

  const ringScale   = useSharedValue(1);
  const ringOpacity = useSharedValue(0.6);

  useEffect(() => {
    ringScale.value = withRepeat(
      withSequence(withTiming(1.3, { duration: 900 }), withTiming(1, { duration: 900 })),
      -1, false,
    );
    ringOpacity.value = withRepeat(
      withSequence(withTiming(0.12, { duration: 900 }), withTiming(0.55, { duration: 900 })),
      -1, false,
    );
    startListening();
  }, []);

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ringScale.value }],
    opacity:   ringOpacity.value,
  }));

  const detectedScale = useSharedValue(0.8);
  useEffect(() => {
    if (listeningState === 'detected') {
      detectedScale.value = withSpring(1, { damping: 12, stiffness: 200 });
    }
  }, [listeningState]);
  const detectedStyle = useAnimatedStyle(() => ({ transform: [{ scale: detectedScale.value }] }));

  const isListening = listeningState === 'listening';
  const isDetected  = listeningState === 'detected';

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      {/* Dismiss */}
      <TouchableOpacity
        style={styles.dismissBtn}
        onPress={() => { stopListening(); onDismiss(); }}
        accessibilityLabel="Dismiss voice trigger"
        accessibilityRole="button"
      >
        <Text style={styles.dismissText}>✕</Text>
      </TouchableOpacity>

      {/* Status */}
      <Text style={styles.title}>
        {isDetected ? 'Keyword Detected!' : isListening ? 'Listening…' : 'Voice Trigger'}
      </Text>
      <Text style={styles.subtitle}>
        {isDetected
          ? `"${detectedKeyword?.toUpperCase()}" · ${((confidence ?? 0) * 100).toFixed(0)}% confidence`
          : 'Say "SOS", "HELP", or "PAHAL"'}
      </Text>

      {/* Mic ring */}
      <View style={styles.micWrap}>
        <Animated.View style={[styles.micRing, ringStyle]} />
        <View style={[styles.micCore, isDetected && styles.micCoreDetected]}>
          <Text style={styles.micIcon}>{isDetected ? '✓' : '🎙️'}</Text>
        </View>
      </View>

      {/* Waveform */}
      {isListening && (
        <View style={styles.waveform}>
          {amplitudes.map((amp, i) => (
            <Animated.View
              key={i}
              style={[styles.bar, { height: Math.max(4, amp * 56), opacity: 0.5 + amp * 0.5 }]}
            />
          ))}
        </View>
      )}

      {isDetected && (
        <Animated.View style={[styles.detectedBadge, detectedStyle]}>
          <Text style={styles.detectedText}>"{detectedKeyword?.toUpperCase()}" DETECTED</Text>
        </Animated.View>
      )}

      {/* Manual trigger */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.manualBtn}
          onPress={onManual}
          accessibilityRole="button"
          accessibilityLabel="Trigger SOS manually"
        >
          <Text style={styles.manualBtnText}>Trigger Manually</Text>
        </TouchableOpacity>
      </View>

      {/* Keyword hints */}
      <View style={styles.keywordsRow}>
        {['SOS', 'HELP', 'PAHAL', 'EMERGENCY'].map((kw) => (
          <View key={kw} style={styles.keywordPill}>
            <Text style={styles.keywordText}>{kw}</Text>
          </View>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: C.surface.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing[5],
    gap: Spacing[6],
  },
  dismissBtn: { position: 'absolute', top: Spacing[4], right: Spacing[4], padding: Spacing[3] },
  dismissText:{ ...Typography.bodyLarge, color: C.content.tertiary },

  title:    { ...Typography.headingLarge, color: C.content.primary, textAlign: 'center' },
  subtitle: { ...Typography.bodySmall,   color: C.content.secondary, textAlign: 'center' },

  micWrap: { alignItems: 'center', justifyContent: 'center', width: 160, height: 160 },
  micRing: {
    position: 'absolute', width: 160, height: 160, borderRadius: 80,
    backgroundColor: C.emergency.DEFAULT,
  },
  micCore: {
    width: 110, height: 110, borderRadius: 55,
    backgroundColor: C.surface.elevated,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: C.emergency.dark,
    ...Shadows.emergency,
  },
  micCoreDetected: { borderColor: C.safe.DEFAULT, backgroundColor: C.surface.secondary },
  micIcon: { fontSize: 40 },

  waveform: { flexDirection: 'row', alignItems: 'center', gap: Spacing[1], height: 60 },
  bar:      { width: 4, borderRadius: 2, backgroundColor: C.emergency.light },

  detectedBadge: {
    backgroundColor: C.safe.dark + '40',
    borderRadius:    BorderRadius.xl,
    paddingVertical:   Spacing[2.5],
    paddingHorizontal: Spacing[5],
    borderWidth: 1, borderColor: C.safe.DEFAULT,
  },
  detectedText: { ...Typography.labelMedium, color: C.safe.light, letterSpacing: 1 },

  actions: { width: '100%' },
  manualBtn: {
    backgroundColor: C.emergency.DEFAULT,
    borderRadius:    BorderRadius.xl,
    paddingVertical: Spacing[4],
    alignItems:      'center',
    ...Shadows.emergencyLg,
  },
  manualBtnText: { ...Typography.labelLarge, color: C.white },

  keywordsRow: { flexDirection: 'row', gap: Spacing[2], flexWrap: 'wrap', justifyContent: 'center' },
  keywordPill: {
    backgroundColor:   C.surface.elevated,
    borderRadius:      BorderRadius.full,
    paddingVertical:   Spacing[1],
    paddingHorizontal: Spacing[3],
    borderWidth: 1, borderColor: C.surface.tertiary,
  },
  keywordText: { ...Typography.caption, color: C.content.secondary },
});
