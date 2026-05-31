import { create } from 'zustand';

type ThemeMode = 'dark' | 'light' | 'system';

interface UIStore {
  themeMode: ThemeMode;
  isBottomSheetOpen: boolean;
  bottomSheetContent: string | null;
  activeModal: string | null;
  isNetworkConnected: boolean;
  isAppReady: boolean;

  setThemeMode: (mode: ThemeMode) => void;
  openBottomSheet: (content: string) => void;
  closeBottomSheet: () => void;
  openModal: (modalId: string) => void;
  closeModal: () => void;
  setNetworkConnected: (connected: boolean) => void;
  setAppReady: (ready: boolean) => void;
}

export const useUIStore = create<UIStore>()((set) => ({
  themeMode: 'dark',
  isBottomSheetOpen: false,
  bottomSheetContent: null,
  activeModal: null,
  isNetworkConnected: true,
  isAppReady: false,

  setThemeMode: (themeMode) => set({ themeMode }),

  openBottomSheet: (content) =>
    set({ isBottomSheetOpen: true, bottomSheetContent: content }),

  closeBottomSheet: () =>
    set({ isBottomSheetOpen: false, bottomSheetContent: null }),

  openModal: (activeModal) => set({ activeModal }),

  closeModal: () => set({ activeModal: null }),

  setNetworkConnected: (isNetworkConnected) => set({ isNetworkConnected }),

  setAppReady: (isAppReady) => set({ isAppReady }),
}));
