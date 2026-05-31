import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Vibration, Linking,
} from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle,
  withRepeat, withSequence, withTiming, withSpring,
} from 'react-native-reanimated';
import { SafeScreen } from '@/components/layout/SafeScreen';
import { SOSButton } from '@/components/ui/SOSButton';
import { Colors } from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { Radius, SemanticSpacing, Shadows } from '@/theme/spacing';
import { EMERGENCY_TYPES, EMERGENCY_HELPLINES } from '@/constants/emergency.constants';
import { useSOSSession } from '@/hooks/useSOSSession';
import { useLocationWatch } from '@/hooks/useLocationWatch';
import type { EmergencyType } from '@/types/emergency.types';

const QUICK_TYPES: EmergencyType[] = [
  'medical', 'fire', 'flood', 'accident', 'violence', 'earthquake', 'missing_person', 'infrastructure', 'other',
];

export default function SOSActivationScreen() {
  const [selectedType, setSelectedType] = useState<EmergencyType>('medical');
  const { startSOS, confirmSOS, phase }  = useSOSSession();
  const { location, address, hasPermission, requestPermission, startTracking } = useLocationWatch();

  // Pulse ring for the outer glow
  const pulseScale   = useSharedValue(1);
  const pulseOpacity = useSharedValue(0.4);

  useEffect(() => {
    pulseScale.value = withRepeat(
      withSequence(withTiming(1.12, { duration: 1000 }), withTiming(1, { duration: 1000 })),
      -1, false,
    );
    pulseOpacity.value = withRepeat(
      withSequence(withTiming(0.1, { duration: 1000 }), withTiming(0.4, { duration: 1000 })),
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

  const dialHelpline = useCallback((number: string) => {
    Linking.openURL(`tel:${number}`);
  }, []);

  return (
    <SafeScreen backgroundColor={Colors.surface.bg} statusBarStyle="light">
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.headerTitle}>Emergency SOS</Text>
            <Text style={styles.headerSub}>
              {address ?? (location ? `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}` : 'Locating...')}
            </Text>
          </View>
          <View style={[styles.locationDot, location ? styles.locationDotActive : null]} />
        </View>

        {/* Type selector */}
        <Text style={styles.sectionLabel}>Emergency Type</Text>
        <View style={styles.typeGrid}>
          {QUICK_TYPES.map((t) => {
            const info     = EMERGENCY_TYPES[t];
            const selected = selectedType === t;
            return (
              <TouchableOpacity
                key={t}
                style={[styles.typeCell, selected && { borderColor: info.color, backgroundColor: info.color + '18' }]}
                onPress={() => setSelectedType(t)}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                accessibilityLabel={info.label}
              >
                <Text style={styles.typeEmoji}>{getTypeEmoji(t)}</Text>
                <Text style={[styles.typeLabel, selected && { color: info.color }]} numberOfLines={2}>
                  {info.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* SOS button */}
        <View style={styles.sosWrap}>
          <Animated.View style={[styles.sosGlow, glowStyle]} />
          <SOSButton
            onTrigger={handleSOSTrigger}
            countdown={3}
            size="lg"
            testID="sos-main-btn"
          />
          <Text style={styles.holdHint}>Hold 3 seconds to activate</Text>
        </View>

        {/* Helplines */}
        <Text style={styles.sectionLabel}>Quick Dial</Text>
        <View style={styles.helplineRow}>
          {EMERGENCY_HELPLINES.slice(0, 4).map((h) => (
            <TouchableOpacity
              key={h.number}
              style={styles.helplineBtn}
              onPress={() => dialHelpline(h.number)}
              accessibilityLabel={`Call ${h.name} at ${h.number}`}
              accessibilityRole="button"
            >
              <Text style={styles.helplineNum}>{h.number}</Text>
              <Text style={styles.helplineName}>{h.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeScreen>
  );
}

function getTypeEmoji(type: EmergencyType): string {
  const MAP: Record<EmergencyType, string> = {
    medical: '🚑', fire: '🔥', flood: '🌊', earthquake: '🌍',
    accident: '🚗', violence: '⚠️', missing_person: '🔍',
    infrastructure: '🏗️', other: '🆘',
  };
  return MAP[type];
}

const styles = StyleSheet.create({
  scroll: { padding: SemanticSpacing.screenPadH, gap: 20, paddingBottom: 40 },

  headerRow: {
    flexDirection:  'row',
    alignItems:     'flex-start',
    justifyContent: 'space-between',
    paddingTop:     8,
  },
  headerTitle: { ...TextStyle_Presets.h3, color: Colors.text.primary },
  headerSub:   { ...TextStyle_Presets.caption, color: Colors.text.tertiary, marginTop: 2, maxWidth: 240 },
  locationDot: {
    width: 10, height: 10, borderRadius: 5, marginTop: 6,
    backgroundColor: Colors.text.disabled,
  },
  locationDotActive: { backgroundColor: Colors.success[400] },

  sectionLabel: { ...TextStyle_Presets.overline, color: Colors.text.tertiary },

  typeGrid: {
    flexDirection: 'row',
    flexWrap:      'wrap',
    gap:           10,
  },
  typeCell: {
    width:           '30%',
    flexGrow:        1,
    backgroundColor: Colors.surface.base,
    borderRadius:    Radius.lg,
    borderWidth:     1,
    borderColor:     Colors.surface.border,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems:      'center',
    gap:             4,
    ...Shadows.xs,
  },
  typeEmoji: { fontSize: 24 },
  typeLabel: { ...TextStyle_Presets.labelXS, color: Colors.text.secondary, textAlign: 'center' },

  sosWrap:   { alignItems: 'center', gap: 12, paddingVertical: 8 },
  sosGlow: {
    position:        'absolute',
    width:           200,
    height:          200,
    borderRadius:    100,
    backgroundColor: Colors.emergency[500],
  },
  holdHint:  { ...TextStyle_Presets.caption, color: Colors.text.tertiary },

  helplineRow: { flexDirection: 'row', gap: 10 },
  helplineBtn: {
    flex:            1,
    backgroundColor: Colors.surface.base,
    borderRadius:    Radius.md,
    borderWidth:     1,
    borderColor:     Colors.surface.border,
    paddingVertical: 12,
    alignItems:      'center',
    gap:             2,
    ...Shadows.xs,
  },
  helplineNum:  { ...TextStyle_Presets.numericSmall, color: Colors.emergency[400] },
  helplineName: { ...TextStyle_Presets.labelXS, color: Colors.text.tertiary },
});
