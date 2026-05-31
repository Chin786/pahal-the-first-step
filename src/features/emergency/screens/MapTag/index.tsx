import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Dimensions,
} from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle,
  withRepeat, withSequence, withTiming,
} from 'react-native-reanimated';
import * as Location from 'expo-location';
import { SafeScreen } from '@/components/layout/SafeScreen';
import { Header } from '@/components/layout/Header';
import { Colors } from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { Radius, SemanticSpacing, Shadows } from '@/theme/spacing';
import { useIncidentStore } from '@/store/incident.store';
import type { GeoCoordinate } from '@/types/emergency.types';

const { width: SW, height: SH } = Dimensions.get('window');
const MAP_HEIGHT = SH * 0.55;

// Grid-based mock map (drop-in for react-native-maps in production)
function MockMap({
  lat, lon, dragging,
}: { lat: number; lon: number; dragging?: boolean }) {
  const GRID = 7;
  return (
    <View style={[map.root, { height: MAP_HEIGHT }]}>
      {/* Grid lines */}
      <View style={map.gridH}>
        {Array.from({ length: GRID }).map((_, i) => (
          <View key={i} style={map.gridLineH} />
        ))}
      </View>
      <View style={map.gridV}>
        {Array.from({ length: GRID }).map((_, i) => (
          <View key={i} style={map.gridLineV} />
        ))}
      </View>

      {/* Accuracy ring */}
      <View style={map.accuracyRing} />

      {/* Pin */}
      <View style={[map.pinContainer, dragging && map.pinDragging]}>
        <View style={map.pin}>
          <Text style={map.pinIcon}>📍</Text>
        </View>
        {!dragging && <View style={map.pinShadow} />}
      </View>

      {/* Coord badge */}
      <View style={map.coordBadge}>
        <Text style={map.coordText}>{lat.toFixed(5)}, {lon.toFixed(5)}</Text>
      </View>
    </View>
  );
}

const map = StyleSheet.create({
  root: {
    width: '100%', backgroundColor: Colors.surface.overlay,
    position: 'relative', alignItems: 'center', justifyContent: 'center',
    overflow: 'hidden',
  },
  gridH: { position: 'absolute', width: '100%', height: '100%', justifyContent: 'space-around' },
  gridV: { position: 'absolute', width: '100%', height: '100%', flexDirection: 'row', justifyContent: 'space-around' },
  gridLineH: { width: '100%', height: 0.5, backgroundColor: Colors.surface.border },
  gridLineV: { width: 0.5, height: '100%', backgroundColor: Colors.surface.border },
  accuracyRing: {
    position: 'absolute',
    width: 90, height: 90, borderRadius: 45,
    backgroundColor: Colors.info[500] + '15',
    borderWidth: 1, borderColor: Colors.info[500] + '40',
  },
  pinContainer: { alignItems: 'center', zIndex: 10 },
  pinDragging:  { opacity: 0.7, transform: [{ translateY: -10 }] },
  pin: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: Colors.emergency[500] + '20',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: Colors.emergency[500],
  },
  pinIcon:   { fontSize: 28 },
  pinShadow: {
    width: 14, height: 4, borderRadius: 7,
    backgroundColor: Colors.emergency[700] + '50', marginTop: 2,
  },
  coordBadge: {
    position: 'absolute', bottom: 12,
    backgroundColor: Colors.surface.base, borderRadius: Radius.md,
    paddingVertical: 5, paddingHorizontal: 12,
    borderWidth: 1, borderColor: Colors.surface.border,
  },
  coordText: { ...TextStyle_Presets.caption, color: Colors.text.secondary, fontFamily: 'monospace' },
});

interface MapTagScreenProps {
  onBack:   () => void;
  onTagged: (address: string) => void;
}

export default function MapTagScreen({ onBack, onTagged }: MapTagScreenProps) {
  const updateDraft         = useIncidentStore((s) => s.updateDraft);
  const existingLocation    = useIncidentStore((s) => s.draft?.location);
  const existingAddress     = useIncidentStore((s) => s.draft?.address);

  const [location, setLocation]   = useState<GeoCoordinate | null>(existingLocation ?? null);
  const [address,  setAddress]    = useState<string>(existingAddress ?? '');
  const [loading,  setLoading]    = useState(false);
  const [error,    setError]      = useState<string | null>(null);
  const [dragging, setDragging]   = useState(false);
  const [mode,     setMode]       = useState<'gps' | 'search'>('gps');

  // Pulse animation while locating
  const gpsScale = useSharedValue(1);
  const gpsStyle = useAnimatedStyle(() => ({
    transform: [{ scale: gpsScale.value }],
  }));
  useEffect(() => {
    if (loading) {
      gpsScale.value = withRepeat(
        withSequence(withTiming(1.15, { duration: 800 }), withTiming(1, { duration: 800 })),
        -1, false,
      );
    } else {
      gpsScale.value = withTiming(1);
    }
  }, [loading]);

  const fetchCurrentLocation = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Location permission denied. Please enable in Settings.');
        return;
      }
      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.BestForNavigation,
      });
      const coords: GeoCoordinate = {
        latitude:  loc.coords.latitude,
        longitude: loc.coords.longitude,
        accuracy:  loc.coords.accuracy ?? undefined,
      };
      setLocation(coords);

      // Reverse geocode
      const [geo] = await Location.reverseGeocodeAsync({
        latitude:  coords.latitude,
        longitude: coords.longitude,
      });
      if (geo) {
        const addr = [geo.name, geo.street, geo.district, geo.city, geo.region]
          .filter(Boolean).join(', ');
        setAddress(addr);
      }
    } catch (e: any) {
      setError(e.message ?? 'Failed to get location');
    } finally {
      setLoading(false);
    }
  }, []);

  // Auto-fetch on mount if no location
  useEffect(() => {
    if (!location) fetchCurrentLocation();
  }, []);

  const handleConfirm = useCallback(() => {
    if (!location) return;
    updateDraft({ location, address: address || undefined, mapTagged: true });
    onTagged(address);
  }, [location, address, updateDraft, onTagged]);

  const handleClear = useCallback(() => {
    setLocation(null);
    setAddress('');
    updateDraft({ location: undefined, address: undefined, mapTagged: false });
  }, [updateDraft]);

  return (
    <SafeScreen backgroundColor={Colors.surface.bg} statusBarStyle="light" edges={['top', 'bottom']}>
      <Header
        title="Tag Location"
        subtitle={location ? 'Location pinned' : 'Getting your location...'}
        onBack={onBack}
        variant="default"
        actionRight={
          location ? (
            <TouchableOpacity onPress={handleClear} style={styles.clearBtn}
              accessibilityLabel="Clear location" accessibilityRole="button">
              <Text style={styles.clearText}>Clear</Text>
            </TouchableOpacity>
          ) : null
        }
      />

      {/* Map */}
      <View style={styles.mapWrap}>
        {location ? (
          <MockMap
            lat={location.latitude}
            lon={location.longitude}
            dragging={dragging}
          />
        ) : (
          <View style={[styles.mapPlaceholder, { height: MAP_HEIGHT }]}>
            <Animated.View style={gpsStyle}>
              <Text style={styles.mapPlaceholderIcon}>{loading ? '⏳' : '📍'}</Text>
            </Animated.View>
            <Text style={styles.mapPlaceholderText}>
              {loading ? 'Acquiring GPS signal...' : 'Tap below to get location'}
            </Text>
          </View>
        )}
      </View>

      {/* Info panel */}
      <View style={styles.panel}>
        {/* Address */}
        {address ? (
          <View style={styles.addressCard}>
            <Text style={styles.addressIcon}>📍</Text>
            <View style={styles.addressBody}>
              <Text style={styles.addressText}>{address}</Text>
              {location?.accuracy && (
                <Text style={styles.accuracyText}>±{Math.round(location.accuracy)}m accuracy</Text>
              )}
            </View>
          </View>
        ) : null}

        {/* Error */}
        {error && (
          <View style={styles.errorCard}>
            <Text style={styles.errorIcon}>⚠️</Text>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* Actions */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.gpsBtn}
            onPress={fetchCurrentLocation}
            disabled={loading}
            accessibilityRole="button"
            accessibilityLabel="Use current GPS location"
          >
            <Text style={styles.gpsBtnIcon}>🎯</Text>
            <Text style={styles.gpsBtnText}>{loading ? 'Locating...' : 'Use Current Location'}</Text>
          </TouchableOpacity>

          {location && (
            <TouchableOpacity
              style={styles.confirmBtn}
              onPress={handleConfirm}
              accessibilityRole="button"
              accessibilityLabel="Confirm location and go back"
              testID="confirm-location-btn"
            >
              <Text style={styles.confirmBtnText}>✓ Confirm Location</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Tips */}
        <View style={styles.tips}>
          <Text style={styles.tipIcon}>💡</Text>
          <Text style={styles.tipText}>
            For poor GPS signal: move to an open area or near a window and tap refresh
          </Text>
        </View>
      </View>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  clearBtn:  { padding: 4 },
  clearText: { ...TextStyle_Presets.labelSmall, color: Colors.emergency[400] },

  mapWrap: { overflow: 'hidden' },
  mapPlaceholder: {
    width: '100%', backgroundColor: Colors.surface.overlay,
    alignItems: 'center', justifyContent: 'center', gap: 12,
    borderBottomWidth: 1, borderBottomColor: Colors.surface.border,
  },
  mapPlaceholderIcon: { fontSize: 56 },
  mapPlaceholderText: { ...TextStyle_Presets.bodySmall, color: Colors.text.tertiary },

  panel: {
    flex: 1, padding: SemanticSpacing.screenPadH, gap: 14, paddingBottom: 28,
    backgroundColor: Colors.surface.base,
    borderTopWidth: 1, borderTopColor: Colors.surface.border,
  },

  addressCard: {
    flexDirection: 'row', gap: 10, alignItems: 'flex-start',
    backgroundColor: Colors.state.infoBg, borderRadius: Radius.xl,
    padding: SemanticSpacing.insetMD, borderWidth: 1, borderColor: Colors.info[700],
  },
  addressIcon: { fontSize: 20, lineHeight: 24 },
  addressBody: { flex: 1 },
  addressText: { ...TextStyle_Presets.bodySmall, color: Colors.text.primary },
  accuracyText:{ ...TextStyle_Presets.caption, color: Colors.text.disabled, marginTop: 2 },

  errorCard: {
    flexDirection: 'row', gap: 8, alignItems: 'flex-start',
    backgroundColor: Colors.state.warningBg, borderRadius: Radius.lg,
    padding: SemanticSpacing.insetMD, borderWidth: 1, borderColor: Colors.warning[700],
  },
  errorIcon: { fontSize: 16 },
  errorText: { ...TextStyle_Presets.caption, color: Colors.warning[300], flex: 1 },

  actions: { gap: 10 },
  gpsBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    backgroundColor: Colors.surface.overlay, borderRadius: Radius.xl, borderWidth: 1,
    borderColor: Colors.surface.border, paddingVertical: 14,
  },
  gpsBtnIcon: { fontSize: 20 },
  gpsBtnText: { ...TextStyle_Presets.labelMedium, color: Colors.text.primary },

  confirmBtn: {
    backgroundColor: Colors.info[500], borderRadius: Radius.xl,
    paddingVertical: 16, alignItems: 'center', ...Shadows.sm,
  },
  confirmBtnText: { ...TextStyle_Presets.labelLarge, color: Colors.white },

  tips: {
    flexDirection: 'row', gap: 8, alignItems: 'flex-start',
    backgroundColor: Colors.surface.overlay, borderRadius: Radius.lg,
    padding: SemanticSpacing.insetSM,
  },
  tipIcon: { fontSize: 14 },
  tipText: { ...TextStyle_Presets.caption, color: Colors.text.disabled, flex: 1 },
});
