import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';

import { API_TIMEOUT_MS, SECURE_STORE_KEYS } from '@/constants/app.constants';
import type { ApiError } from '@/types/api.types';

const getBaseURL = (): string => {
  return process.env.EXPO_PUBLIC_API_BASE_URL ?? 'https://api.pahal.app/v1';
};

// Create axios instance
export const apiClient: AxiosInstance = axios.create({
  baseURL: getBaseURL(),
  timeout: API_TIMEOUT_MS,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'X-App-Version': '1.0.0',
    'X-Platform': 'mobile',
  },
});

// Token getter — injected at runtime to avoid circular deps
let getAccessToken: (() => string | null) | null = null;
let onTokenRefreshFailed: (() => void) | null = null;

export function configureApiClient(
  tokenGetter: () => string | null,
  onAuthFailure: () => void,
): void {
  getAccessToken = tokenGetter;
  onTokenRefreshFailed = onAuthFailure;
}

// Request interceptor — attach Bearer token
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = getAccessToken?.();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor — normalize errors
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiError>) => {
    const status = error.response?.status;

    if (status === 401) {
      onTokenRefreshFailed?.();
    }

    const normalizedError: ApiError = {
      message: error.response?.data?.message ?? error.message ?? 'An unexpected error occurred',
      code: error.response?.data?.code ?? 'UNKNOWN_ERROR',
      statusCode: status ?? 0,
      details: error.response?.data?.details,
      timestamp: new Date().toISOString(),
    };

    return Promise.reject(normalizedError);
  },
);

export default apiClient;
