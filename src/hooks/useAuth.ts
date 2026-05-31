import { useCallback } from 'react';
import { router } from 'expo-router';

import { useAuthStore } from '@/store/auth.store';
import { AuthService } from '@/api/services/auth.service';
import type { LoginPayload, RegisterPayload, User, UserRole } from '@/types/auth.types';

export function useAuth() {
  const { user, tokens, isAuthenticated, isLoading, error, login, logout, setLoading, setError } =
    useAuthStore();

  const handleLogin = useCallback(
    async (payload: LoginPayload) => {
      try {
        setLoading(true);
        setError(null);
        const response = await AuthService.login(payload);
        login(response.user, response.tokens);
        // Route to role-based home
        routeByRole(response.user.role);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Login failed';
        setError(message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [login, setError, setLoading],
  );

  const handleRegister = useCallback(
    async (payload: RegisterPayload) => {
      try {
        setLoading(true);
        setError(null);
        const response = await AuthService.register(payload);
        login(response.user, response.tokens);
        routeByRole(response.user.role);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Registration failed';
        setError(message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [login, setError, setLoading],
  );

  const handleLogout = useCallback(async () => {
    try {
      await AuthService.logout();
    } catch {
      // Ignore logout API errors — clear local state regardless
    } finally {
      logout();
      router.replace('/(auth)/login');
    }
  }, [logout]);

  const isRole = useCallback(
    (role: UserRole) => user?.role === role,
    [user],
  );

  return {
    user,
    tokens,
    isAuthenticated,
    isLoading,
    error,
    role: user?.role ?? null,
    login: handleLogin,
    register: handleRegister,
    logout: handleLogout,
    isRole,
  };
}

function routeByRole(role: UserRole) {
  const routes: Record<UserRole, string> = {
    citizen: '/(citizen)/',
    volunteer: '/(volunteer)/',
    ngo: '/(ngo)/',
    admin: '/(admin)/',
  };
  router.replace(routes[role] as never);
}
