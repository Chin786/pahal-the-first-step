import { create } from 'zustand';

export type Emergency = {
  id: string;
  type: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  status: 'pending' | 'active' | 'dispatched' | 'resolved';
  userId: string;
  userName: string;
  location: { lat: number; lng: number; address: string };
  description: string;
  evidence: Array<{ id: string; type: string; url: string; uploadedAt: string }>;
  responders: Array<{ id: string; name: string; eta: string }>;
  createdAt: string;
  updatedAt: string;
  notificationSent: boolean;
};

interface AdminStore {
  emergencies: Emergency[];
  selectedId: string | null;
  filterStatus: string | null;
  filterSeverity: string | null;
  isLoading: boolean;
  lastRefreshed: number | null;
  notificationLog: Array<{ id: string; title: string; body: string; sentAt: string }>;

  setEmergencies: (list: Emergency[]) => void;
  addEmergency: (e: Emergency) => void;
  updateEmergency: (id: string, patch: Partial<Emergency>) => void;
  selectEmergency: (id: string | null) => void;
  setFilterStatus: (status: string | null) => void;
  setFilterSeverity: (severity: string | null) => void;
  setLoading: (v: boolean) => void;
  logNotification: (n: { id: string; title: string; body: string; sentAt: string }) => void;
  getFiltered: () => Emergency[];
  getSelected: () => Emergency | null;
}

export const useAdminStore = create<AdminStore>((set, get) => ({
  emergencies:    [],
  selectedId:     null,
  filterStatus:   null,
  filterSeverity: null,
  isLoading:      false,
  lastRefreshed:  null,
  notificationLog: [],

  setEmergencies: (list) =>
    set({ emergencies: list, lastRefreshed: Date.now() }),

  addEmergency: (e) =>
    set((s) => ({ emergencies: [e, ...s.emergencies] })),

  updateEmergency: (id, patch) =>
    set((s) => ({
      emergencies: s.emergencies.map((e) =>
        e.id === id ? { ...e, ...patch, updatedAt: new Date().toISOString() } : e,
      ),
    })),

  selectEmergency: (id) => set({ selectedId: id }),

  setFilterStatus:   (filterStatus)   => set({ filterStatus }),
  setFilterSeverity: (filterSeverity) => set({ filterSeverity }),
  setLoading:        (isLoading)      => set({ isLoading }),

  logNotification: (n) =>
    set((s) => ({ notificationLog: [n, ...s.notificationLog] })),

  getFiltered: () => {
    const { emergencies, filterStatus, filterSeverity } = get();
    return emergencies.filter((e) => {
      if (filterStatus   && e.status   !== filterStatus)   return false;
      if (filterSeverity && e.severity !== filterSeverity) return false;
      return true;
    });
  },

  getSelected: () => {
    const { emergencies, selectedId } = get();
    return emergencies.find((e) => e.id === selectedId) ?? null;
  },
}));
