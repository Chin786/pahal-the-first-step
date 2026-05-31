import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  ScrollView,
} from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle, withTiming,
} from 'react-native-reanimated';
import { SafeScreen } from '@/components/layout/SafeScreen';
import { Colors } from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { Radius, SemanticSpacing, Shadows } from '@/theme/spacing';
import { EMERGENCY_TYPES, EMERGENCY_SEVERITY } from '@/constants/emergency.constants';
import { useSOSStore } from '@/store/sos.store';
import type { EmergencySeverity } from '@/types/emergency.types';

const SEVERITY_OPTIONS: EmergencySeverity[] = ['critical', 'high', 'medium', 'low'];
const AUTO_SEND_SEC = 10;

interface EmergencyConfirmScreenProps {
  onConfirm:  () => void;
  onCancel:   () => void;
}

export default function EmergencyConfirmScreen({ onConfirm, onCancel }: EmergencyConfirmScreenProps) {
  const session    = useSOSStore((s) => s.session);
  const { activateSession, cancelSession } = useSOSStore();
  const [severity, setSeverity] = useState<EmergencySeverity>(session?.severity ?? 'critical');
  const [description, setDescription] = useState('');
  const [countdown, setCountdown] = useState(AUTO_SEND_SEC);
  const countRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Auto-send countdown bar
  const barWidth = useSharedValue(1);
  useEffect(() => {
    barWidth.value = withTiming(0, { duration: AUTO_SEND_SEC * 1000 });
    countRef.current = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          if (countRef.current) clearInterval(countRef.current);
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
  const typeInfo     = EMERGENCY_TYPES[session.type];
  const severityInfo = EMERGENCY_SEVERITY[severity];

  return (
    <SafeScreen backgroundColor={Colors.state.emergencyBg} statusBarStyle="light">
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Auto-send bar */}
        <View style={styles.countdownBar}>
          <Animated.View style={[styles.countdownFill, barStyle]} />
        </View>
        <Text style={styles.countdownLabel}>
          Auto-sending in <Text style={styles.countdownNum}>{countdown}s</Text>
        </Text>

        {/* Summary card */}
        <View style={styles.card}>
          <View style={[styles.cardAccent, { backgroundColor: typeInfo.color }]} />
          <View style={styles.cardBody}>
            <Text style={styles.cardType}>{getTypeEmoji(session.type)} {typeInfo.label}</Text>
            {session.address && (
              <Text style={styles.cardAddress}>📍 {session.address}</Text>
            )}
            {session.location && (
              <Text style={styles.cardCoords}>
                {session.location.latitude.toFixed(5)}, {session.location.longitude.toFixed(5)}
                {session.location.accuracy ? `  ±${Math.round(session.location.accuracy)}m` : ''}
              </Text>
            )}
          </View>
        </View>

        {/* Severity picker */}
        <Text style={styles.sectionLabel}>Severity</Text>
        <View style={styles.severityRow}>
          {SEVERITY_OPTIONS.map((sv) => {
            const si   = EMERGENCY_SEVERITY[sv];
            const sel  = severity === sv;
            return (
              <TouchableOpacity
                key={sv}
                style={[styles.severityPill, sel && { backgroundColor: si.color + '25', borderColor: si.color }]}
                onPress={() => setSeverity(sv)}
                accessibilityRole="radio"
                accessibilityState={{ checked: sel }}
                accessibilityLabel={si.label}
              >
                <Text style={[styles.severityLabel, { color: sel ? si.color : Colors.text.secondary }]}>
                  {si.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Optional description */}
        <Text style={styles.sectionLabel}>Additional details (optional)</Text>
        <TextInput
          style={styles.input}
          placeholder="Briefly describe the emergency..."
          placeholderTextColor={Colors.text.disabled}
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={3}
          maxLength={300}
          textAlignVertical="top"
          accessibilityLabel="Emergency description"
        />

        {/* Actions */}
        <TouchableOpacity
          style={styles.confirmBtn}
          onPress={handleConfirm}
          accessibilityRole="button"
          accessibilityLabel="Send SOS now"
          testID="confirm-sos-btn"
        >
          <Text style={styles.confirmText}>🚨 SEND SOS NOW</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cancelBtn}
          onPress={handleCancel}
          accessibilityRole="button"
          accessibilityLabel="Cancel emergency"
        >
          <Text style={styles.cancelText}>Cancel — I'm Safe</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeScreen>
  );
}

function getTypeEmoji(type: string): string {
  const MAP: Record<string, string> = {
    medical: '🚑', fire: '🔥', flood: '🌊', earthquake: '🌍',
    accident: '🚗', violence: '⚠️', missing_person: '🔍',
    infrastructure: '🏗️', other: '🆘',
  };
  return MAP[type] ?? '🆘';
}

const styles = StyleSheet.create({
  scroll: { padding: SemanticSpacing.screenPadH, gap: 18, paddingBottom: 40, paddingTop: 16 },

  countdownBar: {
    height: 4, backgroundColor: Colors.surface.border,
    borderRadius: 2, overflow: 'hidden',
  },
  countdownFill:  { height: '100%', backgroundColor: Colors.emergency[500] },
  countdownLabel: { ...TextStyle_Presets.caption, color: Colors.text.tertiary, textAlign: 'center' },
  countdownNum:   { color: Colors.emergency[400], fontWeight: '700' },

  card: {
    backgroundColor: Colors.surface.base,
    borderRadius:    Radius.xl,
    borderWidth:     1,
    borderColor:     Colors.emergency[700],
    overflow:        'hidden',
    ...Shadows.emergency,
  },
  cardAccent: { height: 4, width: '100%' },
  cardBody:   { padding: SemanticSpacing.insetLG, gap: 6 },
  cardType:   { ...TextStyle_Presets.h4, color: Colors.text.primary },
  cardAddress:{ ...TextStyle_Presets.bodySmall, color: Colors.text.secondary },
  cardCoords: { ...TextStyle_Presets.caption, color: Colors.text.disabled, fontFamily: 'monospace' },

  sectionLabel: { ...TextStyle_Presets.overline, color: Colors.text.tertiary },

  severityRow: { flexDirection: 'row', gap: 8 },
  severityPill: {
    flex: 1, borderRadius: Radius.full, borderWidth: 1,
    borderColor: Colors.surface.border, paddingVertical: 10,
    alignItems: 'center', backgroundColor: Colors.surface.base,
  },
  severityLabel: { ...TextStyle_Presets.labelSmall },

  input: {
    backgroundColor: Colors.surface.base,
    borderRadius:    Radius.lg,
    borderWidth:     1,
    borderColor:     Colors.surface.border,
    padding:         SemanticSpacing.insetMD,
    color:           Colors.text.primary,
    ...TextStyle_Presets.bodySmall,
    minHeight:       90,
  },

  confirmBtn: {
    backgroundColor: Colors.emergency[500],
    borderRadius:    Radius.xl,
    paddingVertical: 18,
    alignItems:      'center',
    ...Shadows.emergencyLg,
  },
  confirmText: { ...TextStyle_Presets.labelLarge, color: Colors.white, letterSpacing: 0.5 },

  cancelBtn: {
    borderRadius:    Radius.xl,
    paddingVertical: 14,
    alignItems:      'center',
    borderWidth:     1,
    borderColor:     Colors.surface.border,
  },
  cancelText: { ...TextStyle_Presets.labelMedium, color: Colors.text.secondary },
});
