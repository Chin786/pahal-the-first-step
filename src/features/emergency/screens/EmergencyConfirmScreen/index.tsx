import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  TextInput, ScrollView,
} from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '@/theme';
import { useSOSStore } from '@/store/sos.store';
import type { EmergencySeverity } from '@/types/emergency.types';

const C = Colors;

type SeverityMeta = { label: string; color: string; bg: string; emoji: string };
const SEVERITY_CONFIG: Record<EmergencySeverity, SeverityMeta> = {
  critical: { label: 'Critical', color: C.emergency.DEFAULT,  bg: C.emergency.muted, emoji: '🔴' },
  high:     { label: 'High',     color: '#DD6B20',             bg: '#FEEBC8',         emoji: '🟠' },
  medium:   { label: 'Medium',   color: C.warning.DEFAULT,    bg: C.warning.muted,   emoji: '🟡' },
  low:      { label: 'Low',      color: C.safe.DEFAULT,       bg: C.safe.muted,      emoji: '🟢' },
};
const SEVERITIES: EmergencySeverity[] = ['critical', 'high', 'medium', 'low'];
const AUTO_SEND_SEC = 10;

const TYPE_EMOJI: Record<string, string> = {
  medical: '🚑', fire: '🔥', flood: '🌊', earthquake: '🌍',
  accident: '🚗', violence: '⚠️', missing_person: '🔍',
  infrastructure: '🏗️', other: '🆘',
};

interface EmergencyConfirmScreenProps {
  onConfirm: () => void;
  onCancel:  () => void;
}

export default function EmergencyConfirmScreen({ onConfirm, onCancel }: EmergencyConfirmScreenProps) {
  const session            = useSOSStore((s) => s.session);
  const activateSession    = useSOSStore((s) => s.activateSession);
  const cancelSession      = useSOSStore((s) => s.cancelSession);
  const [severity,     setSeverity]     = useState<EmergencySeverity>(session?.severity ?? 'critical');
  const [description,  setDescription]  = useState('');
  const [countdown,    setCountdown]    = useState(AUTO_SEND_SEC);
  const countRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const barWidth = useSharedValue(1);
  useEffect(() => {
    barWidth.value = withTiming(0, { duration: AUTO_SEND_SEC * 1000 });
    countRef.current = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          clearInterval(countRef.current!);
          handleConfirm();
          return 0;
        }
        return c - 1;
      });
    }, 1000);
    return () => { if (countRef.current) clearInterval(countRef.current); };
  }, []);

  const barStyle = useAnimatedStyle(() => ({ width: `${barWidth.value * 100}%` as `${number}%` }));

  const handleConfirm = useCallback(() => {
    if (countRef.current) clearInterval(countRef.current);
    activateSession();
    onConfirm();
  }, [activateSession, onConfirm]);

  const handleCancel = useCallback(() => {
    if (countRef.current) clearInterval(countRef.current);
    cancelSession();
    onCancel();
  }, [cancelSession, onCancel]);

  if (!session) return null;

  const sc = SEVERITY_CONFIG[severity];

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

        {/* Auto-send countdown */}
        <View style={styles.countdownTrack}>
          <Animated.View style={[styles.countdownFill, barStyle]} />
        </View>
        <Text style={styles.countdownLabel}>
          Auto-sending in{' '}
          <Text style={styles.countdownNum}>{countdown}s</Text>
        </Text>

        {/* Summary card */}
        <View style={styles.card}>
          <View style={[styles.cardTop, { backgroundColor: '#DD6B20' }]} />
          <View style={styles.cardBody}>
            <Text style={styles.cardType}>
              {TYPE_EMOJI[session.type] ?? '🆘'}  {session.type.replace('_', ' ').toUpperCase()}
            </Text>
            {session.address && (
              <Text style={styles.cardAddress}>📍  {session.address}</Text>
            )}
            {session.location && (
              <Text style={styles.cardCoords}>
                {session.location.latitude.toFixed(5)}, {session.location.longitude.toFixed(5)}
                {session.location.accuracy ? `  ±${Math.round(session.location.accuracy)}m` : ''}
              </Text>
            )}
          </View>
        </View>

        {/* Severity */}
        <Text style={styles.fieldLabel}>Severity</Text>
        <View style={styles.severityRow}>
          {SEVERITIES.map((sv) => {
            const meta = SEVERITY_CONFIG[sv];
            const sel  = severity === sv;
            return (
              <TouchableOpacity
                key={sv}
                style={[
                  styles.severityPill,
                  sel && { backgroundColor: meta.bg, borderColor: meta.color },
                ]}
                onPress={() => setSeverity(sv)}
                accessibilityRole="radio"
                accessibilityState={{ checked: sel }}
                accessibilityLabel={meta.label}
              >
                <Text style={styles.svEmoji}>{meta.emoji}</Text>
                <Text style={[styles.svLabel, { color: sel ? meta.color : C.content.tertiary }]}>
                  {meta.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Description */}
        <Text style={styles.fieldLabel}>Additional details (optional)</Text>
        <TextInput
          style={styles.input}
          placeholder="Briefly describe the emergency…"
          placeholderTextColor={C.content.disabled}
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={3}
          maxLength={300}
          textAlignVertical="top"
          accessibilityLabel="Emergency description"
        />

        {/* Confirm */}
        <TouchableOpacity
          style={styles.confirmBtn}
          onPress={handleConfirm}
          accessibilityRole="button"
          accessibilityLabel="Send SOS now"
          testID="confirm-sos-btn"
        >
          <Text style={styles.confirmText}>🚨  SEND SOS NOW</Text>
        </TouchableOpacity>

        {/* Cancel */}
        <TouchableOpacity
          style={styles.cancelBtn}
          onPress={handleCancel}
          accessibilityRole="button"
          accessibilityLabel="Cancel — I'm safe"
        >
          <Text style={styles.cancelText}>Cancel — I'm Safe</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root:  { flex: 1, backgroundColor: C.surface.primary },
  scroll:{ padding: Spacing[5], gap: Spacing[4], paddingBottom: Spacing[10], paddingTop: Spacing[4] },

  countdownTrack: { height: 4, backgroundColor: C.surface.elevated, borderRadius: 2, overflow: 'hidden' },
  countdownFill:  { height: '100%', backgroundColor: C.emergency.DEFAULT },
  countdownLabel: { ...Typography.caption, color: C.content.tertiary, textAlign: 'center' },
  countdownNum:   { color: C.emergency.light, fontWeight: '700' },

  card:    {
    backgroundColor: C.surface.card, borderRadius: BorderRadius.xl,
    borderWidth: 1, borderColor: C.emergency.dark,
    overflow: 'hidden', ...Shadows.emergency,
  },
  cardTop:     { height: 4, width: '100%' },
  cardBody:    { padding: Spacing[5], gap: Spacing[1.5] },
  cardType:    { ...Typography.headingSmall, color: C.content.primary },
  cardAddress: { ...Typography.bodySmall,   color: C.content.secondary },
  cardCoords:  { ...Typography.caption,     color: C.content.disabled, fontFamily: 'monospace' },

  fieldLabel: { ...Typography.labelSmall, color: C.content.tertiary },

  severityRow: { flexDirection: 'row', gap: Spacing[2] },
  severityPill: {
    flex: 1, borderRadius: BorderRadius.full, borderWidth: 1,
    borderColor: C.surface.elevated, paddingVertical: Spacing[2.5],
    alignItems: 'center', backgroundColor: C.surface.card, gap: Spacing[0.5],
  },
  svEmoji: { fontSize: 16 },
  svLabel: { ...Typography.caption },

  input: {
    backgroundColor: C.surface.card,
    borderRadius:    BorderRadius.lg,
    borderWidth:     1, borderColor: C.surface.elevated,
    padding:         Spacing[4],
    color:           C.content.primary,
    ...Typography.bodySmall,
    minHeight: 90,
  },

  confirmBtn: {
    backgroundColor: C.emergency.DEFAULT,
    borderRadius:    BorderRadius.xl,
    paddingVertical: Spacing[5],
    alignItems:      'center',
    ...Shadows.emergencyLg,
  },
  confirmText: { ...Typography.labelLarge, color: C.white, letterSpacing: 0.5 },

  cancelBtn: {
    borderRadius:    BorderRadius.xl, paddingVertical: Spacing[3.5],
    alignItems:      'center', borderWidth: 1, borderColor: C.surface.elevated,
  },
  cancelText: { ...Typography.labelMedium, color: C.content.secondary },
});
