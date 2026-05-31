import React, { useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
} from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle,
  withRepeat, withSequence, withTiming, withSpring,
} from 'react-native-reanimated';
import { SafeScreen } from '@/components/layout/SafeScreen';
import { Colors } from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { Radius, SemanticSpacing, Shadows } from '@/theme/spacing';
import { useVoiceTrigger } from '@/hooks/useVoiceTrigger';

const BAR_COUNT = 24;

interface VoiceTriggerScreenProps {
  onDetected:  (keyword: string) => void;
  onManual:    () => void;
  onDismiss:   () => void;
}

export default function VoiceTriggerScreen({
  onDetected,
  onManual,
  onDismiss,
}: VoiceTriggerScreenProps) {
  const { listeningState, detectedKeyword, confidence, amplitudes, startListening, stopListening } =
    useVoiceTrigger((kw) => onDetected(kw));

  // Outer ring pulse
  const ringScale   = useSharedValue(1);
  const ringOpacity = useSharedValue(0.6);

  useEffect(() => {
    if (listeningState === 'listening') {
      ringScale.value = withRepeat(
        withSequence(withTiming(1.3, { duration: 900 }), withTiming(1, { duration: 900 })),
        -1, false,
      );
      ringOpacity.value = withRepeat(
        withSequence(withTiming(0.15, { duration: 900 }), withTiming(0.6, { duration: 900 })),
        -1, false,
      );
      startListening();
    }
  }, []);

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ringScale.value }],
    opacity:   ringOpacity.value,
  }));

  // Detected flash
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
    <SafeScreen backgroundColor={Colors.state.emergencyBg} statusBarStyle="light">
      <View style={styles.root}>
        {/* Dismiss */}
        <TouchableOpacity style={styles.dismissBtn} onPress={() => { stopListening(); onDismiss(); }}
          accessibilityLabel="Dismiss voice trigger" accessibilityRole="button">
          <Text style={styles.dismissText}>✕</Text>
        </TouchableOpacity>

        {/* Status */}
        <Text style={styles.title}>
          {isDetected ? 'Keyword Detected!' : isListening ? 'Listening...' : 'Voice Trigger'}
        </Text>
        <Text style={styles.subtitle}>
          {isDetected
            ? `"${detectedKeyword?.toUpperCase()}" · ${((confidence ?? 0) * 100).toFixed(0)}% confidence`
            : 'Say "SOS", "HELP", or "PAHAL"'}
        </Text>

        {/* Mic ring + waveform */}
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
                style={[
                  styles.bar,
                  { height: Math.max(4, amp * 56), opacity: 0.5 + amp * 0.5 },
                ]}
              />
            ))}
          </View>
        )}

        {isDetected && (
          <Animated.View style={[styles.detectedBadge, detectedStyle]}>
            <Text style={styles.detectedText}>
              "{detectedKeyword?.toUpperCase()}" DETECTED
            </Text>
          </Animated.View>
        )}

        {/* Actions */}
        <View style={styles.actions}>
          <TouchableOpacity style={styles.manualBtn} onPress={onManual}
            accessibilityRole="button" accessibilityLabel="Trigger SOS manually">
            <Text style={styles.manualBtnText}>Trigger Manually</Text>
          </TouchableOpacity>
        </View>

        {/* Keywords hint */}
        <View style={styles.keywordsRow}>
          {['SOS', 'HELP', 'PAHAL', 'EMERGENCY'].map((kw) => (
            <View key={kw} style={styles.keywordPill}>
              <Text style={styles.keywordText}>{kw}</Text>
            </View>
          ))}
        </View>
      </View>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: SemanticSpacing.screenPadH, gap: 24,
  },
  dismissBtn: { position: 'absolute', top: 16, right: 16, padding: 12 },
  dismissText: { color: Colors.text.tertiary, fontSize: 18 },

  title:    { ...TextStyle_Presets.h3, color: Colors.text.primary, textAlign: 'center' },
  subtitle: { ...TextStyle_Presets.bodySmall, color: Colors.text.secondary, textAlign: 'center' },

  micWrap: { alignItems: 'center', justifyContent: 'center', width: 160, height: 160 },
  micRing: {
    position: 'absolute', width: 160, height: 160, borderRadius: 80,
    backgroundColor: Colors.emergency[500],
  },
  micCore: {
    width: 110, height: 110, borderRadius: 55,
    backgroundColor: Colors.surface.base,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: Colors.emergency[700],
    ...Shadows.emergency,
  },
  micCoreDetected: { borderColor: Colors.success[500], backgroundColor: Colors.state.successBg },
  micIcon: { fontSize: 40 },

  waveform: { flexDirection: 'row', alignItems: 'center', gap: 3, height: 60 },
  bar: {
    width: 4, borderRadius: 2,
    backgroundColor: Colors.emergency[400],
  },

  detectedBadge: {
    backgroundColor: Colors.success[700] + '40',
    borderRadius:    Radius.lg,
    paddingVertical:   10,
    paddingHorizontal: 20,
    borderWidth: 1, borderColor: Colors.success[500],
  },
  detectedText: { ...TextStyle_Presets.labelMedium, color: Colors.success[300], letterSpacing: 1 },

  actions:      { width: '100%', gap: 12 },
  manualBtn: {
    backgroundColor: Colors.emergency[500],
    borderRadius:    Radius.lg,
    paddingVertical: 16,
    alignItems:      'center',
    ...Shadows.emergencyLg,
  },
  manualBtnText: { ...TextStyle_Presets.labelLarge, color: Colors.white },

  keywordsRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center' },
  keywordPill: {
    backgroundColor: Colors.surface.overlay,
    borderRadius:    Radius.full,
    paddingVertical:   4,
    paddingHorizontal: 12,
    borderWidth: 1, borderColor: Colors.surface.border,
  },
  keywordText: { ...TextStyle_Presets.labelXS, color: Colors.text.secondary },
});
