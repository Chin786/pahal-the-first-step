import { useState, useEffect, useCallback } from 'react';
import * as Location from 'expo-location';

import { useLocationStore } from '@/store/location.store';
import { LOCATION_UPDATE_INTERVAL_MS, LOCATION_DISTANCE_FILTER_M } from '@/constants/app.constants';
import type { GeoCoordinate } from '@/types/emergency.types';

export function useLocation(autoStart = false) {
  const {
    currentLocation,
    isTracking,
    hasPermission,
    error,
    setLocation,
    setTracking,
    setPermission,
    setError,
  } = useLocationStore();

  const [subscription, setSubscription] = useState<Location.LocationSubscription | null>(null);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      const granted = status === 'granted';
      setPermission(granted);
      if (!granted) setError('Location permission denied');
      return granted;
    } catch (err) {
      setError('Failed to request location permission');
      return false;
    }
  }, [setPermission, setError]);

  const getCurrentLocation = useCallback(async (): Promise<GeoCoordinate | null> => {
    try {
      const permission = hasPermission || (await requestPermission());
      if (!permission) return null;

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const coord: GeoCoordinate = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        accuracy: location.coords.accuracy ?? undefined,
        altitude: location.coords.altitude ?? undefined,
        heading: location.coords.heading ?? undefined,
        speed: location.coords.speed ?? undefined,
      };
      setLocation(coord);
      return coord;
    } catch (err) {
      setError('Failed to get current location');
      return null;
    }
  }, [hasPermission, requestPermission, setLocation, setError]);

  const startTracking = useCallback(async (): Promise<void> => {
    if (isTracking) return;
    const permission = hasPermission || (await requestPermission());
    if (!permission) return;

    try {
      const sub = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: LOCATION_UPDATE_INTERVAL_MS,
          distanceInterval: LOCATION_DISTANCE_FILTER_M,
        },
        (location) => {
          setLocation({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            accuracy: location.coords.accuracy ?? undefined,
            altitude: location.coords.altitude ?? undefined,
            heading: location.coords.heading ?? undefined,
            speed: location.coords.speed ?? undefined,
          });
        },
      );
      setSubscription(sub);
      setTracking(true);
    } catch (err) {
      setError('Failed to start location tracking');
    }
  }, [isTracking, hasPermission, requestPermission, setLocation, setTracking, setError]);

  const stopTracking = useCallback((): void => {
    if (subscription) {
      subscription.remove();
      setSubscription(null);
    }
    setTracking(false);
  }, [subscription, setTracking]);

  useEffect(() => {
    if (autoStart) {
      startTracking();
    }
    return () => {
      subscription?.remove();
    };
  }, [autoStart]);

  return {
    currentLocation,
    isTracking,
    hasPermission,
    error,
    requestPermission,
    getCurrentLocation,
    startTracking,
    stopTracking,
  };
}
