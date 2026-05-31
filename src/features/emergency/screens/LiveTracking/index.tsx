import React, { useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Share, Linking,
} from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle,
  withRepeat, withSequence, withTiming,
} from 'react-native-reanimated';
import { SafeScreen } from '@/components/layout/SafeScreen';
import { Header } from '@/components/layout/Header';
import { Colors } from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { Radius, SemanticSpacing, Shadows } from '@/theme/spacing';
import { useSOSStore } from '@/store/sos.store';
import { useLocationWatch } from '@/hooks/useLocationWatch';
import type { ResponderInfo } from '@/types/sos.types';

// Placeholder MapView (swap in react-native-maps in production)
function MapPlaceholder({ lat, lon }: { lat: number; lon: number }) {
  return (
    <View style={map.container}>
      <View style={map.grid}>
        {Array.from({ length: 25 }).map((_, i) => <View key={i} style={map.cell} />)}
      </View>
      <View style={map.pinWrap}>
        <View style={map.pin}>
          <Text style={map.pinIcon}>📍</Text>
        </View>
        <View style={map.pinShadow} />
      </View>
      <View style={map.coordBadge}>
        <Text style={map.coordText}>{lat.toFixed(4)}, {lon.toFixed(4)}</Text>
      </View>
    </View>
  );
}

const map = StyleSheet.create({
  container: {
    flex: 1, backgroundColor: Colors.surface.overlay,
    borderRadius: Radius.xl, overflow: 'hidden',
    position: 'relative', alignItems: 'center', justifyContent: 'center',
    minHeight: 240,
  },
  grid: { position: 'absolute', width: '100%', height: '100%', flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: '20%', height: '20%', borderWidth: 0.5, borderColor: Colors.surface.border },
  pinWrap: { alignItems: 'center' },
  pin: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: Colors.emergency[500] + '20',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: Colors.emergency[500],
  },
  pinIcon:    { fontSize: 24 },
  pinShadow: { width: 12, height: 4, borderRadius: 6, backgroundColor: Colors.emergency[700] + '40', marginTop: 2 },
  coordBadge: {
    position: 'absolute', bottom: 12, left: 12,
    backgroundColor: Colors.surface.base,
    borderRadius: Radius.md, paddingVertical: 4, paddingHorizontal: 10,
    borderWidth: 1, borderColor: Colors.surface.border,
  },
  coordText: { ...TextStyle_Presets.caption, color: Colors.text.secondary, fontFamily: 'monospace' },
});

interface LiveTrackingScreenProps {
  onBack:       () => void;
  onMarkSafe:   () => void;
}

export default function LiveTrackingScreen({ onBack, onMarkSafe }: LiveTrackingScreenProps) {
  const session   = useSOSStore((s) => s.session);
  const responder = useSOSStore((s) => s.responder);
  const { location, address, accuracy, startTracking, isTracking } = useLocationWatch();

  // Live pulse indicator
  const pulseScale   = useSharedValue(1);
  const pulseOpacity = useSharedValue(0.8);
  useEffect(() => {
    pulseScale.value = withRepeat(
      withSequence(withTiming(1.8, { duration: 1200 }), withTiming(1, { duration: 0 })),
      -1, false,
    );
    pulseOpacity.value = withRepeat(
      withSequence(withTiming(0, { duration: 1200 }), withTiming(0.8, { duration: 0 })),
      -1, false,
    );
    if (!isTracking) startTracking();
  }, []);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
    opacity:   pulseOpacity.value,
  }));

  const shareLocation = async () => {
    if (!location) return;
    const url = `https://www.google.com/maps?q=${location.latitude},${location.longitude}`;
    await Share.share({ message: `🚨 EMERGENCY - My live location: ${url}` });
  };

  const displayLat  = location?.latitude  ?? session?.location?.latitude  ?? 0;
  const displayLon  = location?.longitude ?? session?.location?.longitude ?? 0;
  const displayAddr = address ?? session?.address ?? 'Acquiring location...';

  return (
    <SafeScreen backgroundColor={Colors.surface.bg} statusBarStyle="light" edges={['top', 'bottom']}>
      <Header
        title="Live Tracking"
        subtitle={session?.id ? `ID: ${session.id.slice(0, 8).toUpperCase()}` : undefined}
        onBack={onBack}
        variant="emergency"
        actionRight={
          <View style={styles.liveBadge}>
            <Animated.View style={[styles.livePulse, pulseStyle]} />
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
        }
      />

      <View style={styles.mapWrap}>
        <MapPlaceholder lat={displayLat} lon={displayLon} />
      </View>

      {/* Info panel */}
      <View style={styles.panel}>
        {/* Address */}
        <View style={styles.addressRow}>
          <Text style={styles.addressIcon}>📍</Text>
          <View style={styles.addressBody}>
            <Text style={styles.addressText} numberOfLines={2}>{displayAddr}</Text>
            {accuracy !== null && (
              <Text style={styles.accuracyText}>±{Math.round(accuracy)}m accuracy</Text>
            )}
          </View>
        </View>

        {/* Responder */}
        {responder && <ResponderMiniCard responder={responder} />}

        {/* Actions */}
        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.actionBtn} onPress={shareLocation}
            accessibilityLabel="Share location" accessibilityRole="button">
            <Text style={styles.actionIcon}>📤</Text>
            <Text style={styles.actionLabel}>Share</Text>
          </TouchableOpacity>

          {responder?.phone && (
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => Linking.openURL(`tel:${responder.phone}`)}
              accessibilityLabel={`Call ${responder.name}`} accessibilityRole="button"
            >
              <Text style={styles.actionIcon}>📞</Text>
              <Text style={styles.actionLabel}>Call</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[styles.actionBtn, styles.safeBtn]}
            onPress={onMarkSafe}
            accessibilityLabel="Mark myself safe" accessibilityRole="button"
          >
            <Text style={styles.actionIcon}>✅</Text>
            <Text style={[styles.actionLabel, { color: Colors.success[400] }]}>I'm Safe</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeScreen>
  );
}

function ResponderMiniCard({ responder }: { responder: ResponderInfo }) {
  return (
    <View style={respCard.container}>
      <View style={respCard.avatar}>
        <Text style={respCard.avatarText}>{responder.name[0]}</Text>
      </View>
      <View style={respCard.info}>
        <Text style={respCard.name}>{responder.name}</Text>
        <Text style={respCard.role}>{responder.role}{responder.unit ? ` · ${responder.unit}` : ''}</Text>
      </View>
      {responder.etaMinutes !== undefined && (
        <View style={respCard.eta}>
          <Text style={respCard.etaNum}>{responder.etaMinutes}'</Text>
          <Text style={respCard.etaLabel}>ETA</Text>
        </View>
      )}
    </View>
  );
}

const respCard = StyleSheet.create({
  container: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: Colors.state.infoBg, borderRadius: Radius.lg,
    padding: SemanticSpacing.insetMD, borderWidth: 1, borderColor: Colors.info[700],
  },
  avatar: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: Colors.info[500], alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { ...TextStyle_Presets.labelLarge, color: Colors.white },
  info:       { flex: 1 },
  name:       { ...TextStyle_Presets.labelMedium, color: Colors.text.primary },
  role:       { ...TextStyle_Presets.caption, color: Colors.text.tertiary },
  eta:        { alignItems: 'center' },
  etaNum:     { ...TextStyle_Presets.numericSmall, color: Colors.info[400] },
  etaLabel:   { ...TextStyle_Presets.labelXS, color: Colors.text.disabled },
});

const styles = StyleSheet.create({
  mapWrap: { flex: 1, margin: SemanticSpacing.screenPadH, borderRadius: Radius.xl, overflow: 'hidden' },

  liveBadge: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  livePulse: {
    position: 'absolute', width: 12, height: 12,
    borderRadius: 6, backgroundColor: Colors.emergency[500],
  },
  liveDot:   { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.emergency[400] },
  liveText:  { ...TextStyle_Presets.labelXS, color: Colors.emergency[400], letterSpacing: 1 },

  panel: {
    backgroundColor: Colors.surface.base,
    borderTopLeftRadius: Radius.xl, borderTopRightRadius: Radius.xl,
    borderTopWidth: 1, borderColor: Colors.surface.border,
    padding: SemanticSpacing.insetLG, gap: 14,
    paddingBottom: 28,
    ...Shadows.lg,
  },
  addressRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  addressIcon:{ fontSize: 20, lineHeight: 24 },
  addressBody:{ flex: 1 },
  addressText:{ ...TextStyle_Presets.bodySmall, color: Colors.text.primary },
  accuracyText:{ ...TextStyle_Presets.caption, color: Colors.text.disabled },

  actionsRow: { flexDirection: 'row', gap: 10 },
  actionBtn: {
    flex: 1, backgroundColor: Colors.surface.overlay,
    borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.surface.border,
    paddingVertical: 12, alignItems: 'center', gap: 4,
  },
  safeBtn: { borderColor: Colors.success[700], backgroundColor: Colors.state.successBg },
  actionIcon: { fontSize: 22 },
  actionLabel:{ ...TextStyle_Presets.labelXS, color: Colors.text.secondary },
});
