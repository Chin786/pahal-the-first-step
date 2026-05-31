/**
 * useProtectedRoute
 * Enforces authentication and optional role-based access.
 *
 * Usage:
 *   useProtectedRoute();                    // any logged-in user
 *   useProtectedRoute({ role: 'admin' });   // admin only
 */
import { useEffect } from 'react';
import { router } from 'expo-router';
import { useAuthStore } from '@/store/auth.store';
import { ROLE_HOME_ROUTES } from '@/constants/roles.constants';
import { ROUTES } from '@/constants/routes.constants';
import type { UserRole } from '@/types/auth.types';

interface Options {
  /** If set, only this role may access the route. Others are redirected to their own home. */
  role?: UserRole;
}

export function useProtectedRoute(options?: Options) {
  const { isAuthenticated, isInitialized, user } = useAuthStore();

  useEffect(() => {
    if (!isInitialized) return;                 // wait for hydration

    if (!isAuthenticated) {
      // Not logged in → send to login
      router.replace(ROUTES.AUTH_LOGIN as any);
      return;
    }

    if (options?.role && user?.role !== options.role) {
      // Wrong role → send to own home
      const ownHome = ROLE_HOME_ROUTES[user!.role];
      router.replace(ownHome as any);
    }
  }, [isAuthenticated, isInitialized, user, options?.role]);

  return {
    isReady:         isInitialized,
    isAuthenticated,
    user,
    role: user?.role ?? null,
  };
}
