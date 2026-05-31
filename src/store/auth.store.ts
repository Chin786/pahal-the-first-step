import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

import type { User, AuthTokens, UserRole } from '@/types/auth.types';

interface AuthStore {
  // State
  user:            User | null;
  tokens:          AuthTokens | null;
  isAuthenticated: boolean;
  isLoading:       boolean;
  isInitialized:   boolean;
  error:           string | null;

  // Actions
  setUser:    (user: User) => void;
  setTokens:  (tokens: AuthTokens) => void;
  setLoading: (loading: boolean) => void;
  setError:   (error: string | null) => void;
  login:      (user: User, tokens: AuthTokens) => void;
  logout:     () => void;
  updateUser: (updates: Partial<User>) => void;
  initialize: () => void;
  getRole:    () => UserRole | null;
  isRole:     (role: UserRole) => boolean;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      // Initial state
      user:            null,
      tokens:          null,
      isAuthenticated: false,
      isLoading:       false,
      isInitialized:   false,
      error:           null,

      // Actions
      setUser:   (user)           => set({ user }),
      setTokens: (tokens)         => set({ tokens }),
      setLoading:(isLoading)      => set({ isLoading }),
      setError:  (error)          => set({ error }),

      login: (user, tokens) =>
        set({ user, tokens, isAuthenticated: true, isLoading: false, error: null }),

      logout: () =>
        set({ user: null, tokens: null, isAuthenticated: false, isLoading: false, error: null }),

      updateUser: (updates) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...updates } : null,
        })),

      initialize: () => set({ isInitialized: true }),
      getRole:    () => get().user?.role ?? null,
      isRole:     (role) => get().user?.role === role,
    }),
    {
      name:    'pahal-auth-store',
      storage: createJSONStorage(() => AsyncStorage),
      // Only persist what's needed — not loading/error states
      partialize: (state) => ({
        user:            state.user,
        tokens:          state.tokens,
        isAuthenticated: state.isAuthenticated,
      }),
      // Mark initialized when rehydration completes
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.initialize();
        }
      },
    },
  ),
);
