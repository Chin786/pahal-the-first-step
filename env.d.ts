declare module '@env' {
  export const EXPO_PUBLIC_API_BASE_URL: string;
  export const EXPO_PUBLIC_WS_BASE_URL: string;
  export const EXPO_PUBLIC_ENVIRONMENT: 'development' | 'staging' | 'production';
  export const EXPO_PUBLIC_GOOGLE_MAPS_API_KEY: string;
  export const EXPO_PUBLIC_SUPABASE_URL: string;
  export const EXPO_PUBLIC_SUPABASE_ANON_KEY: string;
  export const EXPO_PUBLIC_SENTRY_DSN: string;
}

declare namespace NodeJS {
  interface ProcessEnv {
    EXPO_PUBLIC_API_BASE_URL: string;
    EXPO_PUBLIC_WS_BASE_URL: string;
    EXPO_PUBLIC_ENVIRONMENT: 'development' | 'staging' | 'production';
    EXPO_PUBLIC_GOOGLE_MAPS_API_KEY: string;
    EXPO_PUBLIC_SUPABASE_URL: string;
    EXPO_PUBLIC_SUPABASE_ANON_KEY: string;
    EXPO_PUBLIC_SENTRY_DSN: string;
    EAS_PROJECT_ID: string;
  }
}
