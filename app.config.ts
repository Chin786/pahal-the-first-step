import { ExpoConfig, ConfigContext } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'PAHAL',
  slug: 'pahal',
  version: '1.0.0',
  orientation: 'portrait',

  // ─── Use assets that actually exist ────────────────────────────────
  icon: './assets/icon.png',
  scheme: 'pahal',
  userInterfaceStyle: 'automatic',

  splash: {
    image: './assets/splash-icon.png',
    resizeMode: 'contain',
    backgroundColor: '#0F172A',
  },

  assetBundlePatterns: ['**/*'],

  ios: {
    supportsTablet: true,
    bundleIdentifier: 'com.pahal.emergency',
    infoPlist: {
      NSLocationWhenInUseUsageDescription:
        'PAHAL needs your location to dispatch emergency help and show nearby resources.',
      NSLocationAlwaysAndWhenInUseUsageDescription:
        'PAHAL needs background location access for real-time emergency tracking.',
      NSCameraUsageDescription:
        'PAHAL uses the camera to capture incident media for emergency documentation.',
      NSMicrophoneUsageDescription:
        'PAHAL uses the microphone for emergency audio recording.',
      NSPhotoLibraryUsageDescription:
        'PAHAL needs photo library access to upload incident media.',
    },
  },

  android: {
    adaptiveIcon: {
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundColor: '#0F172A',
    },
    package: 'com.pahal.emergency',
    permissions: [
      'ACCESS_FINE_LOCATION',
      'ACCESS_COARSE_LOCATION',
      'ACCESS_BACKGROUND_LOCATION',
      'CAMERA',
      'READ_EXTERNAL_STORAGE',
      'WRITE_EXTERNAL_STORAGE',
      'RECEIVE_BOOT_COMPLETED',
      'VIBRATE',
      'USE_BIOMETRIC',
      'USE_FINGERPRINT',
    ],
  },

  web: {
    favicon: './assets/favicon.png',
    bundler: 'metro',
    output: 'static',
  },

  plugins: [
    'expo-router',
    [
      'expo-location',
      {
        locationAlwaysAndWhenInUsePermission:
          'PAHAL needs your location to dispatch emergency help.',
        locationAlwaysPermission:
          'PAHAL needs background location for real-time tracking.',
        locationWhenInUsePermission:
          'PAHAL needs your location to show nearby emergency resources.',
        isIosBackgroundLocationEnabled: true,
      },
    ],
    [
      'expo-camera',
      {
        cameraPermission: 'PAHAL uses the camera to document emergencies.',
        microphonePermission: 'PAHAL uses the microphone for emergency audio.',
        recordAudioAndroid: true,
      },
    ],
    'expo-secure-store',
    'expo-image-picker',
  ],

  experiments: {
    typedRoutes: true,
  },

  extra: {
    eas: {
      projectId: process.env.EAS_PROJECT_ID,
    },
    apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL,
    wsBaseUrl: process.env.EXPO_PUBLIC_WS_BASE_URL,
    googleMapsApiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY,
    supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL,
    supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
    sentryDsn: process.env.EXPO_PUBLIC_SENTRY_DSN,
    environment: process.env.EXPO_PUBLIC_ENVIRONMENT ?? 'development',
  },
});
