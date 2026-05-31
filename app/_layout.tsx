/**
 * PAHAL Root Layout
 * – Waits for Zustand AsyncStorage hydration
 * – Enforces authentication guard
 * – Wires deep link handler
 * – SplashScreen guard (native only)
 */
import React, { useEffect } from 'react';
import { Stack, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StyleSheet, Platform, View, ActivityIndicator } from 'react-native';

import { AppProviders }          from '@/providers/AppProviders';
import { useAuthStore }          from '@/store/auth.store';
import { ROLE_HOME_ROUTES }      from '@/constants/roles.constants';
import { ROUTES }                from '@/constants/routes.constants';
import { useDeepLink }           from '@/hooks/useDeepLink';
import { Colors }                from '@/theme/colors';

// Native-only SplashScreen (not available on web)
let SplashScreen: typeof import('expo-splash-screen') | null = null;
if (Platform.OS !== 'web') {
  SplashScreen = require('expo-splash-screen');
  SplashScreen?.preventAutoHideAsync?.();
}

// ─── Deep link bootstrap (runs inside providers) ──────────────────────────────
function DeepLinkBootstrap() {
  useDeepLink();
  return null;
}

// ─── Navigation guard ─────────────────────────────────────────────────────────
function NavigationGuard() {
  const { isAuthenticated, user, isInitialized } = useAuthStore();

  useEffect(() => {
    if (!isInitialized) return;

    // Hide native splash once hydration is done
    if (Platform.OS !== 'web') {
      SplashScreen?.hideAsync?.();
    }

    if (!isAuthenticated) {
      // Show splash first (it auto-redirects to onboarding/login)
      router.replace(ROUTES.AUTH_SPLASH as any);
    } else if (user?.role) {
      router.replace(ROLE_HOME_ROUTES[user.role] as any);
    }
  }, [isAuthenticated, user, isInitialized]);

  return null;
}

// ─── Root layout ─────────────────────────────────────────────────────────────
export default function RootLayout() {
  const { isInitialized } = useAuthStore();

  // Show a loading screen until the store is hydrated
  if (!isInitialized) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={Colors.emergency[500]} />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={styles.root}>
      <AppProviders>
        <StatusBar style="light" />
        <NavigationGuard />
        <DeepLinkBootstrap />
        <Stack
          screenOptions={{
            headerShown:        false,
            contentStyle:       { backgroundColor: Colors.surface.bg },
            animation:          'fade',
          }}
        >
          {/* Auth group */}
          <Stack.Screen name="(auth)"      options={{ animation: 'none' }} />
          {/* Role groups */}
          <Stack.Screen name="(citizen)"   options={{ animation: 'none' }} />
          <Stack.Screen name="(volunteer)" options={{ animation: 'none' }} />
          <Stack.Screen name="(ngo)"       options={{ animation: 'none' }} />
          <Stack.Screen name="(admin)"     options={{ animation: 'none' }} />
          {/* Root index */}
          <Stack.Screen name="index"       options={{ animation: 'none' }} />
        </Stack>
      </AppProviders>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root:    { flex: 1, backgroundColor: Colors.surface.bg },
  loading: {
    flex: 1,
    backgroundColor: Colors.surface.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
