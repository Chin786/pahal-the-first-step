import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Vibration, ScrollView, Alert,
} from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle,
  withTiming, withRepeat, withSequence, withSpring,
  interpolate, runOnJS,
} from 'react-native-reanimated';
import {
  GestureDetector, Gesture,
} from 'react-native-gesture-handler';
import { router, useLocalSearchParams } from 'expo-router';
import * as Location from 'expo-location';
import { Colors } from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { Radius, SemanticSpacing } from '@/theme/spacing';
import { EmergencyService } from '@/api/services/emergency.service';
import { useAuthStore } from '@/store/auth.store';
import { EMERGENCY_TYPES } from '@/api/mock/mockData';

const HOLD_DURATION = 3000; // 3 seconds

export default function SOSScreen() {
  const { type: preselectedType } = useLocalSearchParams<{ type?: string }>();
  const { user } = useAuthStore();
  const [selectedType, setSelectedType] = useState(preselectedType ?? '');
  const [phase, setPhase] = useState<'idle' | 'holding' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState('');
  const [locationStatus, setLocationStatus] = useState<'idle' | 'acquiring' | 'ok' | 'denied'>('idle');
  const [location, setLocation] = useState<{ lat: number; lng: number; address: string } | null>(null);
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Animations
  const progress    = useSharedValue(0);
  const ringPulse   = useSharedValue(1);
  const btnScale    = useSharedValue(1);
  const countdown   = useSharedValue(3);

  useEffect(() => {
    acquireLocation();
    return () => { if (holdTimerRef.current) clearTimeout(holdTimerRef.current); };
  }, []);

  async function acquireLocation() {
    setLocationStatus('acquiring');
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') { setLocationStatus('denied'); return; }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const [geo] = await Location.reverseGeocodeAsync({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
      setLocation({
        lat: loc.coords.latitude,
        lng: loc.coords.longitude,
        address: [geo?.name, geo?.city, geo?.region].filter(Boolean).join(', ') || 'Location acquired',
      });
      setLocationStatus('ok');
    } catch {
      setLocation({ lat: 28.6139, lng: 77.2090, address: 'New Delhi (fallback)' });
      setLocationStatus('ok');
    }
  }

  function startHold() {
    if (!selectedType) { setError('Select an emergency type first'); return; }
    if (phase !== 'idle') return;
    setPhase('holding');
    setError('');
    Vibration.vibrate(50);

    // Ring pulses
    ringPulse.value = withRepeat(
      withSequence(withTiming(1.25, { duration: 600 }), withTiming(1, { duration: 600 })),
      -1, false,
    );
    // Progress arc
    progress.value = withTiming(1, { duration: HOLD_DURATION });
    // Scale down slightly
    btnScale.value = withSpring(0.94);

    holdTimerRef.current = setTimeout(() => triggerSOS(), HOLD_DURATION);
  }

  function cancelHold() {
    if (phase !== 'holding') return;
    setPhase('idle');
    if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
    progress.value  = withTiming(0, { duration: 200 });
    ringPulse.value = withTiming(1, { duration: 200 });
    btnScale.value  = withSpring(1);
  }

  async function triggerSOS() {
    setPhase('sending');
    ringPulse.value = withTiming(1);
    btnScale.value  = withSpring(1);
    Vibration.vibrate([0, 200, 100, 200]);

    try {
      const payload = {
        userId:      user?.id ?? 'anon',
        type:        selectedType,
        location:    location ?? { lat: 28.6139, lng: 77.2090, address: 'Unknown location' },
        description: `${selectedType.toUpperCase()} emergency reported by ${user?.name ?? 'Citizen'}`,
      };
      await EmergencyService.createSOS(payload);
      setPhase('sent');
      setTimeout(() => router.push('/(citizen)/evidence'), 1500);
    } catch (e: any) {
      setPhase('idle');
      setError('Failed to send SOS. Check your connection.');
      progress.value = withTiming(0, { duration: 300 });
    }
  }

  // Animated styles
  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ringPulse.value }],
    opacity:   interpolate(ringPulse.value, [1, 1.25], [0.35, 0]),
  }));
  const btnScaleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: btnScale.value }],
  }));
  const progressStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
  }));

  const gesture = Gesture.LongPress()
    .minDuration(HOLD_DURATION)
    .onBegin(() => runOnJS(startHold)())
    .onFinalize(() => runOnJS(cancelHold)());

  if (phase === 'sent') {
    return (
      <View style={[styles.root, styles.sentRoot]}>
        <Text style={styles.sentEmoji}>{'\u2705'}</Text>
        <Text style={styles.sentTitle}>SOS Sent!</Text>
        <Text style={styles.sentSub}>Authorities notified. Moving to evidence upload...</Text>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll}>

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} testID="sos-back">
            <Text style={styles.backText}>{'\u2190 Back'}</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Emergency SOS</Text>
          <Text style={styles.sub}>Select type · Hold button · Release when done</Text>
        </View>

        {/* Location status */}
        <View style={[styles.locRow, locationStatus === 'denied' && styles.locRowError]}>
          <Text style={styles.locEmoji}>
            {locationStatus === 'ok' ? '\uD83D\uDCCD' : locationStatus === 'acquiring' ? '\u23F3' : '\u26A0\uFE0F'}
          </Text>
          <Text style={styles.locText}>
            {locationStatus === 'ok'       ? location?.address
           : locationStatus === 'acquiring' ? 'Acquiring location...'
           : 'Location denied — using fallback'}
          </Text>
        </View>

        {/* Emergency type grid */}
        <Text style={styles.sectionLabel}>Emergency Type</Text>
        <View style={styles.typeGrid}>
          {EMERGENCY_TYPES.map((t) => (
            <TouchableOpacity
              key={t.id}
              style={[
                styles.typeCard,
                selectedType === t.id && { borderColor: t.color, backgroundColor: t.color + '18' },
              ]}
              onPress={() => { setSelectedType(t.id); setError(''); }}
              testID={`type-${t.id}`}
              activeOpacity={0.8}
            >
              <Text style={styles.typeEmoji}>{t.emoji}</Text>
              <Text style={[styles.typeLabel, selectedType === t.id && { color: t.color }]}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        {/* SOS Button */}
        <View style={styles.btnContainer}>
          {/* Pulse rings */}
          {phase === 'holding' && (
            <>
              <Animated.View style={[styles.ring, styles.ring1, ringStyle]} />
              <Animated.View style={[styles.ring, styles.ring2, ringStyle]} />
            </>
          )}

          <GestureDetector gesture={gesture}>
            <Animated.View
              style={[styles.sosBtn, btnScaleStyle, phase === 'sending' && styles.sosBtnSending]}
              testID="sos-hold-button"
            >
              <Text style={styles.sosEmoji}>
                {phase === 'idle'    ? '\uD83D\uDEA8'
               : phase === 'holding' ? '\uD83D\uDEA8'
               : phase === 'sending' ? '\u23F3'
               : '\u2705'}
              </Text>
              <Text style={styles.sosBtnLabel}>
                {phase === 'idle'    ? 'HOLD TO ACTIVATE'
               : phase === 'holding' ? 'HOLD...'
               : phase === 'sending' ? 'SENDING...'
               : 'SENT'}
              </Text>

              {/* Progress bar at bottom of button */}
              {phase === 'holding' && (
                <View style={styles.progressTrack}>
                  <Animated.View style={[styles.progressBar, progressStyle]} />
                </View>
              )}
            </Animated.View>
          </GestureDetector>

          <Text style={styles.holdHint}>
            {phase === 'idle' ? 'Press and hold for 3 seconds' : phase === 'holding' ? 'Keep holding...' : ''}
          </Text>
        </View>

        {/* Cancel during hold */}
        {phase === 'holding' && (
          <TouchableOpacity style={styles.cancelBtn} onPress={cancelHold} testID="sos-cancel">
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
}

const BTN_SIZE = 180;
const styles = StyleSheet.create({
  root:       { flex: 1, backgroundColor: Colors.surface.bg },
  scroll:     { paddingHorizontal: SemanticSpacing.screenPadH, paddingTop: 56, paddingBottom: 40 },
  sentRoot:   { alignItems: 'center', justifyContent: 'center' },
  sentEmoji:  { fontSize: 64, marginBottom: 16 },
  sentTitle:  { ...TextStyle_Presets.h2, color: Colors.white, marginBottom: 8 },
  sentSub:    { ...TextStyle_Presets.bodyMedium, color: Colors.text.tertiary, textAlign: 'center', paddingHorizontal: 32 },

  header:     { marginBottom: 20 },
  backText:   { ...TextStyle_Presets.bodyMedium, color: Colors.primary[400], marginBottom: 12 },
  title:      { ...TextStyle_Presets.h2, color: Colors.white, marginBottom: 4 },
  sub:        { ...TextStyle_Presets.caption, color: Colors.text.tertiary },

  locRow:     { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: Colors.surface.raised,
                borderRadius: Radius.md, padding: 10, marginBottom: 20, borderWidth: 1, borderColor: Colors.surface.border },
  locRowError:{ borderColor: Colors.warning[700] },
  locEmoji:   { fontSize: 16 },
  locText:    { ...TextStyle_Presets.caption, color: Colors.text.secondary, flex: 1 },

  sectionLabel: { ...TextStyle_Presets.labelSmall, color: Colors.text.tertiary, marginBottom: 10 },
  typeGrid:   { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 },
  typeCard: {
    width: '22%', alignItems: 'center', gap: 6, backgroundColor: Colors.surface.raised,
    borderRadius: Radius.lg, paddingVertical: 12, borderWidth: 1.5, borderColor: Colors.surface.border,
  },
  typeEmoji:  { fontSize: 22 },
  typeLabel:  { ...TextStyle_Presets.caption, color: Colors.text.tertiary, textAlign: 'center' },
  errorText:  { ...TextStyle_Presets.bodySmall, color: Colors.emergency[400], textAlign: 'center', marginBottom: 12 },

  btnContainer: { alignItems: 'center', marginVertical: 24, position: 'relative', height: BTN_SIZE + 60 },
  ring:         { position: 'absolute', borderRadius: BTN_SIZE, borderWidth: 2, borderColor: Colors.emergency[500] },
  ring1:        { width: BTN_SIZE + 40, height: BTN_SIZE + 40 },
  ring2:        { width: BTN_SIZE + 80, height: BTN_SIZE + 80 },
  sosBtn: {
    width:           BTN_SIZE,
    height:          BTN_SIZE,
    borderRadius:    BTN_SIZE / 2,
    backgroundColor: Colors.emergency[600],
    alignItems:      'center',
    justifyContent:  'center',
    borderWidth:     3,
    borderColor:     Colors.emergency[400],
    gap:             6,
    overflow:        'hidden',
  },
  sosBtnSending: { backgroundColor: Colors.warning[700] },
  sosEmoji:      { fontSize: 40 },
  sosBtnLabel:   { ...TextStyle_Presets.overline, color: Colors.white },
  holdHint:      { ...TextStyle_Presets.caption, color: Colors.text.disabled, marginTop: 8, position: 'absolute', bottom: 0 },

  progressTrack: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 5, backgroundColor: 'rgba(0,0,0,0.3)' },
  progressBar:   { height: '100%', backgroundColor: Colors.white, borderRadius: 3 },

  cancelBtn: { alignSelf: 'center', paddingVertical: 12, paddingHorizontal: 32,
               backgroundColor: Colors.surface.raised, borderRadius: Radius.full, borderWidth: 1, borderColor: Colors.surface.border },
  cancelText:{ ...TextStyle_Presets.bodyMedium, color: Colors.text.secondary },
});
