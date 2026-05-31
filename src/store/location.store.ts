import { create } from 'zustand';

import type { GeoCoordinate } from '@/types/emergency.types';

interface LocationStore {
  currentLocation: GeoCoordinate | null;
  isTracking: boolean;
  hasPermission: boolean;
  accuracy: 'low' | 'medium' | 'high' | null;
  lastUpdatedAt: string | null;
  error: string | null;

  setLocation: (location: GeoCoordinate) => void;
  setTracking: (isTracking: boolean) => void;
  setPermission: (hasPermission: boolean) => void;
  setAccuracy: (accuracy: 'low' | 'medium' | 'high') => void;
  setError: (error: string | null) => void;
  clearLocation: () => void;
}

export const useLocationStore = create<LocationStore>()((set) => ({
  currentLocation: null,
  isTracking: false,
  hasPermission: false,
  accuracy: null,
  lastUpdatedAt: null,
  error: null,

  setLocation: (location) =>
    set({ currentLocation: location, lastUpdatedAt: new Date().toISOString(), error: null }),

  setTracking: (isTracking) => set({ isTracking }),

  setPermission: (hasPermission) => set({ hasPermission }),

  setAccuracy: (accuracy) => set({ accuracy }),

  setError: (error) => set({ error }),

  clearLocation: () =>
    set({ currentLocation: null, isTracking: false, lastUpdatedAt: null }),
}));
