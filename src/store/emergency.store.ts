import { create } from 'zustand';

import type {
  EmergencyIncident,
  EmergencyFilter,
  EmergencyStatus,
  GeoCoordinate,
} from '@/types/emergency.types';

interface ActiveSOS {
  id: string;
  type: string;
  location: GeoCoordinate;
  startedAt: string;
  status: EmergencyStatus;
}

interface EmergencyStore {
  // State
  activeIncidents: EmergencyIncident[];
  selectedIncident: EmergencyIncident | null;
  activeSOS: ActiveSOS | null;
  filters: EmergencyFilter;
  isSOSActive: boolean;
  sosCountdown: number;
  nearbyCount: number;

  // Actions
  setActiveIncidents: (incidents: EmergencyIncident[]) => void;
  addIncident: (incident: EmergencyIncident) => void;
  updateIncident: (id: string, updates: Partial<EmergencyIncident>) => void;
  removeIncident: (id: string) => void;
  selectIncident: (incident: EmergencyIncident | null) => void;
  startSOS: (sos: ActiveSOS) => void;
  updateSOSStatus: (status: EmergencyStatus) => void;
  clearSOS: () => void;
  setSOSCountdown: (countdown: number) => void;
  setFilters: (filters: Partial<EmergencyFilter>) => void;
  resetFilters: () => void;
  setNearbyCount: (count: number) => void;
}

const DEFAULT_FILTERS: EmergencyFilter = {};

export const useEmergencyStore = create<EmergencyStore>()((set) => ({
  // Initial state
  activeIncidents: [],
  selectedIncident: null,
  activeSOS: null,
  filters: DEFAULT_FILTERS,
  isSOSActive: false,
  sosCountdown: 0,
  nearbyCount: 0,

  // Actions
  setActiveIncidents: (activeIncidents) => set({ activeIncidents }),

  addIncident: (incident) =>
    set((state) => ({ activeIncidents: [incident, ...state.activeIncidents] })),

  updateIncident: (id, updates) =>
    set((state) => ({
      activeIncidents: state.activeIncidents.map((i) =>
        i.id === id ? { ...i, ...updates } : i,
      ),
      selectedIncident:
        state.selectedIncident?.id === id
          ? { ...state.selectedIncident, ...updates }
          : state.selectedIncident,
    })),

  removeIncident: (id) =>
    set((state) => ({
      activeIncidents: state.activeIncidents.filter((i) => i.id !== id),
      selectedIncident: state.selectedIncident?.id === id ? null : state.selectedIncident,
    })),

  selectIncident: (selectedIncident) => set({ selectedIncident }),

  startSOS: (sos) => set({ activeSOS: sos, isSOSActive: true }),

  updateSOSStatus: (status) =>
    set((state) => ({
      activeSOS: state.activeSOS ? { ...state.activeSOS, status } : null,
    })),

  clearSOS: () => set({ activeSOS: null, isSOSActive: false, sosCountdown: 0 }),

  setSOSCountdown: (sosCountdown) => set({ sosCountdown }),

  setFilters: (filters) =>
    set((state) => ({ filters: { ...state.filters, ...filters } })),

  resetFilters: () => set({ filters: DEFAULT_FILTERS }),

  setNearbyCount: (nearbyCount) => set({ nearbyCount }),
}));
