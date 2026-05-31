import { useCallback, useEffect, useRef, useState } from 'react';
import * as Location from 'expo-location';
import { useSOSStore } from '@/store/sos.store';
import type { GeoCoordinate } from '@/types/emergency.types';

export interface UseLocationWatchReturn {
  location:       GeoCoordinate | null;
  address:        string | null;
  accuracy:       number | null;
  hasPermission:  boolean;
  isTracking:     boolean;
  error:          string | null;
  requestPermission: () => Promise<boolean>;
  startTracking:  () => void;
  stopTracking:   () => void;
}

export function useLocationWatch(): UseLocationWatchReturn {
  const [location,      setLocation]      = useState<GeoCoordinate | null>(null);
  const [address,       setAddress]       = useState<string | null>(null);
  const [accuracy,      setAccuracy]      = useState<number | null>(null);
  const [hasPermission, setHasPermission] = useState(false);
  const [isTracking,    setIsTracking]    = useState(false);
  const [error,         setError]         = useState<string | null>(null);

  const subRef = useRef<Location.LocationSubscription | null>(null);
  const { updateLocation } = useSOSStore();

  const requestPermission = useCallback(async (): Promise<boolean> => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      const granted = status === 'granted';
      setHasPermission(granted);
      if (!granted) setError('Location permission denied');
      return granted;
    } catch (e) {
      setError('Failed to request location permission');
      return false;
    }
  }, []);

  const startTracking = useCallback(async () => {
    if (isTracking) return;
    try {
      const sub = await Location.watchPositionAsync(
        {
          accuracy:          Location.Accuracy.BestForNavigation,
          timeInterval:      3000,
          distanceInterval:  5,
        },
        async (loc) => {
          const coords: GeoCoordinate = {
            latitude:  loc.coords.latitude,
            longitude: loc.coords.longitude,
            accuracy:  loc.coords.accuracy ?? undefined,
            altitude:  loc.coords.altitude ?? undefined,
            heading:   loc.coords.heading ?? undefined,
            speed:     loc.coords.speed ?? undefined,
          };
          setLocation(coords);
          setAccuracy(loc.coords.accuracy ?? null);

          // Reverse geocode
          try {
            const [geo] = await Location.reverseGeocodeAsync({
              latitude:  coords.latitude,
              longitude: coords.longitude,
            });
            if (geo) {
              const parts = [geo.street, geo.district, geo.city, geo.region].filter(Boolean);
              const addr  = parts.join(', ');
              setAddress(addr);
              updateLocation(coords, addr);
            } else {
              updateLocation(coords);
            }
          } catch {
            updateLocation(coords);
          }
        },
      );
      subRef.current = sub;
      setIsTracking(true);
      setError(null);
    } catch (e) {
      setError('Failed to start location tracking');
    }
  }, [isTracking, updateLocation]);

  const stopTracking = useCallback(() => {
    if (subRef.current) {
      subRef.current.remove();
      subRef.current = null;
    }
    setIsTracking(false);
  }, []);

  // Check initial permission
  useEffect(() => {
    Location.getForegroundPermissionsAsync().then(({ status }) => {
      setHasPermission(status === 'granted');
    });
    return () => stopTracking();
  }, [stopTracking]);

  return { location, address, accuracy, hasPermission, isTracking, error, requestPermission, startTracking, stopTracking };
}
