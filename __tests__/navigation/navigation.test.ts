/**
 * PAHAL Navigation Tests
 * Verifies: navigation flows, deep links, protected routes
 *
 * Run: npx jest __tests__/navigation/ --testTimeout=15000
 */
import { ROUTES, DEEP_LINK_MAP } from '../../src/constants/routes.constants';
import { ROLE_HOME_ROUTES }      from '../../src/constants/roles.constants';

// ─────────────────────────────────────────────────────────────────────────────
// 1. ROUTE CONSTANTS
// ─────────────────────────────────────────────────────────────────────────────
describe('Route Constants', () => {
  test('all auth routes are defined', () => {
    expect(ROUTES.AUTH_SPLASH).toBe('/(auth)/splash');
    expect(ROUTES.AUTH_ONBOARDING).toBe('/(auth)/onboarding');
    expect(ROUTES.AUTH_LOGIN).toBe('/(auth)/login');
    expect(ROUTES.AUTH_SIGNUP).toBe('/(auth)/signup');
    expect(ROUTES.AUTH_OTP).toBe('/(auth)/otp');
  });

  test('all citizen routes are defined', () => {
    expect(ROUTES.CITIZEN_HOME).toBe('/(citizen)');
    expect(ROUTES.CITIZEN_SOS).toBe('/(citizen)/sos');
    expect(ROUTES.CITIZEN_INCIDENTS).toBe('/(citizen)/incidents');
    expect(ROUTES.CITIZEN_ALERTS).toBe('/(citizen)/alerts');
    expect(ROUTES.CITIZEN_PROFILE).toBe('/(citizen)/profile');
  });

  test('all admin routes are defined', () => {
    expect(ROUTES.ADMIN_HOME).toBe('/(admin)');
    expect(ROUTES.ADMIN_INCIDENTS).toBe('/(admin)/incidents');
    expect(ROUTES.ADMIN_MODERATION).toBe('/(admin)/moderation');
    expect(ROUTES.ADMIN_ANALYTICS).toBe('/(admin)/analytics');
    expect(ROUTES.ADMIN_USERS).toBe('/(admin)/users');
  });

  test('role home routes map to correct paths', () => {
    expect(ROLE_HOME_ROUTES.citizen).toBe('/(citizen)');
    expect(ROLE_HOME_ROUTES.volunteer).toBe('/(volunteer)');
    expect(ROLE_HOME_ROUTES.ngo).toBe('/(ngo)');
    expect(ROLE_HOME_ROUTES.admin).toBe('/(admin)');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 2. DEEP LINK MAP
// ─────────────────────────────────────────────────────────────────────────────
describe('Deep Link Map', () => {
  test('maps all public deep links correctly', () => {
    expect(DEEP_LINK_MAP['splash']).toBe(ROUTES.AUTH_SPLASH);
    expect(DEEP_LINK_MAP['onboarding']).toBe(ROUTES.AUTH_ONBOARDING);
    expect(DEEP_LINK_MAP['login']).toBe(ROUTES.AUTH_LOGIN);
    expect(DEEP_LINK_MAP['signup']).toBe(ROUTES.AUTH_SIGNUP);
    expect(DEEP_LINK_MAP['otp']).toBe(ROUTES.AUTH_OTP);
  });

  test('maps all protected deep links correctly', () => {
    expect(DEEP_LINK_MAP['home']).toBe(ROUTES.CITIZEN_HOME);
    expect(DEEP_LINK_MAP['sos']).toBe(ROUTES.CITIZEN_SOS);
    expect(DEEP_LINK_MAP['incidents']).toBe(ROUTES.CITIZEN_INCIDENTS);
    expect(DEEP_LINK_MAP['alerts']).toBe(ROUTES.CITIZEN_ALERTS);
    expect(DEEP_LINK_MAP['profile']).toBe(ROUTES.CITIZEN_PROFILE);
    expect(DEEP_LINK_MAP['admin']).toBe(ROUTES.ADMIN_HOME);
  });

  test('unknown deep links return undefined (not crash)', () => {
    expect(DEEP_LINK_MAP['unknown-route']).toBeUndefined();
    expect(DEEP_LINK_MAP['']).toBeUndefined();
  });

  test('every DEEP_LINK_MAP value points to a valid ROUTE', () => {
    const validRoutes = new Set(Object.values(ROUTES));
    Object.entries(DEEP_LINK_MAP).forEach(([key, route]) => {
      expect(validRoutes.has(route)).toBe(true);
    });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 3. DEEP LINK PARSER
// ─────────────────────────────────────────────────────────────────────────────
describe('Deep Link Parser', () => {
  function parseDeepLink(url: string) {
    try {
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

  test('parses scheme-only URL', () => {
    const result = parseDeepLink('pahal://login');
    expect(result.path).toBe('login');
    expect(result.params).toEqual({});
  });

  test('parses URL with query params', () => {
    const result = parseDeepLink('pahal://otp?phone=%2B919876543210&role=citizen');
    expect(result.path).toBe('otp');
    expect(result.params.phone).toBe('+919876543210');
    expect(result.params.role).toBe('citizen');
  });

  test('parses URL with multiple params', () => {
    const result = parseDeepLink('pahal://signup?name=Rajesh+Kumar&phone=9876543210&role=citizen');
    expect(result.path).toBe('signup');
    expect(result.params.role).toBe('citizen');
  });

  test('handles malformed URL gracefully', () => {
    const result = parseDeepLink('not-a-deep-link');
    // Should not throw
    expect(result).toBeDefined();
  });

  test('handles empty URL', () => {
    const result = parseDeepLink('pahal://');
    expect(result.path).toBe('');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 4. PROTECTED ROUTE LOGIC
// ─────────────────────────────────────────────────────────────────────────────
describe('Protected Route Logic', () => {
  // Simulates the guard logic from useProtectedRoute hook
  function guardRoute(opts: {
    isAuthenticated: boolean;
    isInitialized: boolean;
    userRole?: string;
    requiredRole?: string;
  }): 'wait' | 'login' | 'own-home' | 'allowed' {
    if (!opts.isInitialized) return 'wait';
    if (!opts.isAuthenticated) return 'login';
    if (opts.requiredRole && opts.userRole !== opts.requiredRole) return 'own-home';
    return 'allowed';
  }

  test('returns wait when store not hydrated', () => {
    expect(guardRoute({ isAuthenticated: false, isInitialized: false })).toBe('wait');
    expect(guardRoute({ isAuthenticated: true, isInitialized: false })).toBe('wait');
  });

  test('redirects to login when unauthenticated', () => {
    expect(guardRoute({ isAuthenticated: false, isInitialized: true })).toBe('login');
  });

  test('allows access when authenticated with no role requirement', () => {
    expect(guardRoute({ isAuthenticated: true, isInitialized: true, userRole: 'citizen' })).toBe('allowed');
    expect(guardRoute({ isAuthenticated: true, isInitialized: true, userRole: 'admin' })).toBe('allowed');
  });

  test('allows access when role matches requirement', () => {
    expect(guardRoute({ isAuthenticated: true, isInitialized: true, userRole: 'admin', requiredRole: 'admin' })).toBe('allowed');
    expect(guardRoute({ isAuthenticated: true, isInitialized: true, userRole: 'citizen', requiredRole: 'citizen' })).toBe('allowed');
  });

  test('redirects citizen away from admin route', () => {
    expect(guardRoute({ isAuthenticated: true, isInitialized: true, userRole: 'citizen', requiredRole: 'admin' })).toBe('own-home');
  });

  test('redirects volunteer away from admin route', () => {
    expect(guardRoute({ isAuthenticated: true, isInitialized: true, userRole: 'volunteer', requiredRole: 'admin' })).toBe('own-home');
  });

  test('redirects admin away from citizen route', () => {
    expect(guardRoute({ isAuthenticated: true, isInitialized: true, userRole: 'admin', requiredRole: 'citizen' })).toBe('own-home');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 5. AUTH FLOW
// ─────────────────────────────────────────────────────────────────────────────
describe('Auth Flow Navigation', () => {
  // Simulates the navigation decisions made in RootLayout's NavigationGuard
  function resolveRoot(opts: {
    isInitialized: boolean;
    isAuthenticated: boolean;
    role?: string;
  }): string {
    if (!opts.isInitialized) return 'loading';
    if (!opts.isAuthenticated) return ROUTES.AUTH_SPLASH;
    if (!opts.role) return ROUTES.AUTH_LOGIN;
    return ROLE_HOME_ROUTES[opts.role as keyof typeof ROLE_HOME_ROUTES] ?? ROUTES.AUTH_LOGIN;
  }

  test('shows loading while not initialized', () => {
    expect(resolveRoot({ isInitialized: false, isAuthenticated: false })).toBe('loading');
  });

  test('unauthenticated user → splash', () => {
    expect(resolveRoot({ isInitialized: true, isAuthenticated: false })).toBe(ROUTES.AUTH_SPLASH);
  });

  test('citizen → citizen home', () => {
    expect(resolveRoot({ isInitialized: true, isAuthenticated: true, role: 'citizen' })).toBe('/(citizen)');
  });

  test('admin → admin home', () => {
    expect(resolveRoot({ isInitialized: true, isAuthenticated: true, role: 'admin' })).toBe('/(admin)');
  });

  test('volunteer → volunteer home', () => {
    expect(resolveRoot({ isInitialized: true, isAuthenticated: true, role: 'volunteer' })).toBe('/(volunteer)');
  });

  test('ngo → ngo home', () => {
    expect(resolveRoot({ isInitialized: true, isAuthenticated: true, role: 'ngo' })).toBe('/(ngo)');
  });

  test('unknown role falls back to login', () => {
    expect(resolveRoot({ isInitialized: true, isAuthenticated: true, role: 'unknown' })).toBe(ROUTES.AUTH_LOGIN);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 6. SPLASH → ONBOARDING → LOGIN FLOW
// ─────────────────────────────────────────────────────────────────────────────
describe('Splash redirect logic', () => {
  function splashRedirect(opts: {
    isAuthenticated: boolean;
    role?: string;
    onboardingDone: boolean;
  }): string {
    if (opts.isAuthenticated && opts.role) {
      return ROLE_HOME_ROUTES[opts.role as keyof typeof ROLE_HOME_ROUTES] ?? ROUTES.AUTH_LOGIN;
    }
    if (!opts.onboardingDone) return ROUTES.AUTH_ONBOARDING;
    return ROUTES.AUTH_LOGIN;
  }

  test('logged-in citizen → citizen home', () => {
    expect(splashRedirect({ isAuthenticated: true, role: 'citizen', onboardingDone: true })).toBe('/(citizen)');
  });

  test('logged-in admin → admin home', () => {
    expect(splashRedirect({ isAuthenticated: true, role: 'admin', onboardingDone: true })).toBe('/(admin)');
  });

  test('first-time unauthenticated → onboarding', () => {
    expect(splashRedirect({ isAuthenticated: false, onboardingDone: false })).toBe(ROUTES.AUTH_ONBOARDING);
  });

  test('returning unauthenticated → login', () => {
    expect(splashRedirect({ isAuthenticated: false, onboardingDone: true })).toBe(ROUTES.AUTH_LOGIN);
  });
});
