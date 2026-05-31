/**
 * useDeepLink
 * Listens to incoming deep links (pahal://<path>?<params>)
 * and navigates accordingly, respecting auth state.
 *
 * Examples:
 *   pahal://login
 *   pahal://sos
 *   pahal://otp?phone=%2B919876543210&role=citizen
 *   pahal://incidents
 *   pahal://admin
 */
import { useEffect } from 'react';
import { Linking } from 'react-native';
import { router } from 'expo-router';
import { useAuthStore } from '@/store/auth.store';
import { DEEP_LINK_MAP, ROUTES } from '@/constants/routes.constants';
import { ROLE_HOME_ROUTES } from '@/constants/roles.constants';

function parseDeepLink(url: string): { path: string; params: Record<string, string> } {
  try {
    // pahal://some/path?key=value
    const withoutScheme = url.replace(/^pahal:\/\//, '');
    const [pathPart, queryPart] = withoutScheme.split('?');
    const path = pathPart ?? '';
    const params: Record<string, string> = {};
    if (queryPart) {
      queryPart.split('&').forEach((kv) => {
        const [k, v] = kv.split('=');
        if (k) params[decodeURIComponent(k)] = decodeURIComponent(v ?? '');
      });
    }
    return { path, params };
  } catch {
    return { path: '', params: {} };
  }
}

function handleLink(url: string, isAuthenticated: boolean, userRole?: string) {
  if (!url.startsWith('pahal://')) return;

  const { path, params } = parseDeepLink(url);
  const route = DEEP_LINK_MAP[path];

  if (!route) return;   // unknown deep link — ignore

  // Auth-protected routes: redirect to login if not signed in
  const publicRoutes: string[] = [
    ROUTES.AUTH_SPLASH,
    ROUTES.AUTH_ONBOARDING,
    ROUTES.AUTH_LOGIN,
    ROUTES.AUTH_SIGNUP,
    ROUTES.AUTH_OTP,
  ];

  if (!publicRoutes.includes(route) && !isAuthenticated) {
    router.replace(ROUTES.AUTH_LOGIN as any);
    return;
  }

  // Admin deep link: enforce role
  if (route === ROUTES.ADMIN_HOME && userRole !== 'admin') {
    const home = ROLE_HOME_ROUTES[userRole as keyof typeof ROLE_HOME_ROUTES] ?? ROUTES.AUTH_LOGIN;
    router.replace(home as any);
    return;
  }

  // Navigate with params if present
  if (Object.keys(params).length > 0) {
    router.push({ pathname: route as any, params });
  } else {
    router.push(route as any);
  }
}

export function useDeepLink() {
  const { isAuthenticated, user } = useAuthStore();

  useEffect(() => {
    // Handle cold-start URL
    Linking.getInitialURL().then((url) => {
      if (url) handleLink(url, isAuthenticated, user?.role);
    });

    // Handle foreground links
    const sub = Linking.addEventListener('url', ({ url }) => {
      handleLink(url, isAuthenticated, user?.role);
    });

    return () => sub.remove();
  }, [isAuthenticated, user]);
}
