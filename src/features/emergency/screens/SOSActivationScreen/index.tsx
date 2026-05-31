import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Vibration, Linking,
} from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle,
  withRepeat, withSequence, withTiming, withSpring,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '@/theme';
import { useSOSSession } from '@/hooks/useSOSSession';
import { useLocationWatch } from '@/hooks/useLocationWatch';
import type { EmergencyType } from '@/types/emergency.types';

// ─── Token aliases for readability ───
const C = Colors;

type EmergencyTypeConfig = { label: string; emoji: string; color: string };
const EMERGENCY_TYPES: Record<string, EmergencyTypeConfig> = {
  medical:        { label: 'Medical',       emoji: '🚑', color: C.emergency.DEFAULT },
  fire:           { label: 'Fire',          emoji: '🔥', color: '#DD6B20' },
  flood:          { label: 'Flood',         emoji: '🌊', color: C.civic[400] },
  earthquake:     { label: 'Earthquake',    emoji: '🌍', color: '#744210' },
  accident:       { label: 'Accident',      emoji: '🚗', color: C.warning.DEFAULT },
  violence:       { label: 'Violence',      emoji: '⚠️', color: C.emergency.DEFAULT },
  missing_person: { label: 'Missing',       emoji: '🔍', color: C.civic[500] },
  infrastructure: { label: 'Infrastructure',emoji: '🏗️', color: '#718096' },
  other:          { label: 'Other',         emoji: '🆘', color: C.content.tertiary },
};

const QUICK_TYPES = Object.keys(EMERGENCY_TYPES) as EmergencyType[];

const HELPLINES = [
  { name: 'Police',   number: '100' },
  { name: 'Amb.',     number: '108' },
  { name: 'Fire',     number: '101' },
  { name: 'Women',    number: '1091' },
];

export default function SOSActivationScreen() {
  const [selectedType, setSelectedType] = useState<EmergencyType>('medical');
  const { startSOS, confirmSOS } = useSOSSession();
  const { location, address, hasPermission, requestPermission, startTracking } = useLocationWatch();

  const pulseScale   = useSharedValue(1);
  const pulseOpacity = useSharedValue(0.4);

  useEffect(() => {
    pulseScale.value = withRepeat(
      withSequence(withTiming(1.12, { duration: 1000 }), withTiming(1, { duration: 1000 })),
      -1, false,
    );
    pulseOpacity.value = withRepeat(
      withSequence(withTiming(0.08, { duration: 1000 }), withTiming(0.35, { duration: 1000 })),
      -1, false,
    );
  }, []);

  const glowStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
    opacity:   pulseOpacity.value,
  }));

  useEffect(() => {
    if (!hasPermission) requestPermission().then((ok) => { if (ok) startTracking(); });
    else startTracking();
  }, [hasPermission]);

  const handleSOSTrigger = useCallback(() => {
    Vibration.vibrate([0, 100, 60, 100, 60, 200]);
    startSOS(selectedType, 'critical');
    confirmSOS();
  }, [startSOS, confirmSOS, selectedType]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>Emergency SOS</Text>
            <Text style={styles.headerSub} numberOfLines={2}>
              {address ?? (location
                ? `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`
                : 'Acquiring location…')}
            </Text>
          </View>
          <View style={[styles.locationDot, location ? styles.locationDotActive : null]} />
        </View>

        {/* Category label */}
        <Text style={styles.sectionLabel}>Emergency Type</Text>

        {/* Type grid */}
        <View style={styles.typeGrid}>
          {QUICK_TYPES.map((t) => {
            const info     = EMERGENCY_TYPES[t];
            const selected = selectedType === t;
            return (
              <TouchableOpacity
                key={t}
                style={[
                  styles.typeCell,
                  selected && { borderColor: info.color, backgroundColor: info.color + '18' },
                ]}
                onPress={() => setSelectedType(t)}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                accessibilityLabel={info.label}
              >
                <Text style={styles.typeEmoji}>{info.emoji}</Text>
                <Text
                  style={[styles.typeLabel, selected && { color: info.color }]}
                  numberOfLines={2}
                >
                  {info.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* SOS button */}
        <View style={styles.sosWrap}>
          <Animated.View style={[styles.sosGlow, glowStyle]} />
          <TouchableOpacity
            style={styles.sosBtn}
            onLongPress={handleSOSTrigger}
            delayLongPress={3000}
            accessibilityRole="button"
            accessibilityLabel="Hold 3 seconds to activate SOS"
            testID="sos-main-btn"
          >
            <Text style={styles.sosBtnText}>SOS</Text>
            <Text style={styles.sosBtnSub}>HOLD 3 SEC</Text>
          </TouchableOpacity>
          <Text style={styles.holdHint}>Hold 3 seconds to activate</Text>
        </View>

        {/* Helplines */}
        <Text style={styles.sectionLabel}>Quick Dial</Text>
        <View style={styles.helplineRow}>
          {HELPLINES.map((h) => (
            <TouchableOpacity
              key={h.number}
              style={styles.helplineBtn}
              onPress={() => Linking.openURL(`tel:${h.number}`)}
              accessibilityLabel={`Call ${h.name} at ${h.number}`}
              accessibilityRole="button"
            >
              <Text style={styles.helplineNum}>{h.number}</Text>
              <Text style={styles.helplineName}>{h.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: C.surface.primary },
  scroll:   { padding: Spacing[5], gap: Spacing[5], paddingBottom: Spacing[10] },

  headerRow: {
    flexDirection:  'row',
    alignItems:     'flex-start',
    justifyContent: 'space-between',
    paddingTop:     Spacing[2],
  },
  headerText:  { flex: 1, marginRight: Spacing[3] },
  headerTitle: { ...Typography.headingMedium, color: C.content.primary },
  headerSub:   { ...Typography.caption,       color: C.content.tertiary, marginTop: Spacing[1] },
  locationDot: {
    width: 10, height: 10, borderRadius: 5, marginTop: Spacing[1.5],
    backgroundColor: C.content.disabled,
  },
  locationDotActive: { backgroundColor: C.safe.DEFAULT },

  sectionLabel: {
    ...Typography.labelSmall,
    color: C.content.tertiary,
  },

  typeGrid: {
    flexDirection: 'row',
    flexWrap:      'wrap',
    gap:           Spacing[2.5],
  },
  typeCell: {
    width:           '30%',
    flexGrow:        1,
    backgroundColor: C.surface.card,
    borderRadius:    BorderRadius.lg,
    borderWidth:     1,
    borderColor:     C.surface.elevated,
    paddingVertical:   Spacing[3],
    paddingHorizontal: Spacing[2],
    alignItems:      'center',
    gap:             Spacing[1],
    ...Shadows.xs,
  },
  typeEmoji: { fontSize: 24 },
  typeLabel: { ...Typography.caption, color: C.content.secondary, textAlign: 'center' },

  sosWrap: { alignItems: 'center', gap: Spacing[3], paddingVertical: Spacing[2] },
  sosGlow: {
    position:        'absolute',
    width:           200,
    height:          200,
    borderRadius:    100,
    backgroundColor: C.emergency.DEFAULT,
  },
  sosBtn: {
    width:           160,
    height:          160,
    borderRadius:    80,
    backgroundColor: C.emergency.DEFAULT,
    alignItems:      'center',
    justifyContent:  'center',
    ...Shadows.emergencyLg,
  },
  sosBtnText: {
    ...Typography.displaySmall,
    color:        C.white,
    letterSpacing: 2,
  },
  sosBtnSub: {
    ...Typography.labelSmall,
    color:   C.white,
    opacity: 0.8,
    marginTop: Spacing[1],
  },
  holdHint: { ...Typography.caption, color: C.content.tertiary },

  helplineRow: { flexDirection: 'row', gap: Spacing[2.5] },
  helplineBtn: {
    flex:            1,
    backgroundColor: C.surface.card,
    borderRadius:    BorderRadius.lg,
    borderWidth:     1,
    borderColor:     C.surface.elevated,
    paddingVertical: Spacing[3],
    alignItems:      'center',
    gap:             Spacing[0.5],
    ...Shadows.xs,
  },
  helplineNum:  { ...Typography.labelMedium, color: C.emergency.light },
  helplineName: { ...Typography.caption,     color: C.content.tertiary },
});
