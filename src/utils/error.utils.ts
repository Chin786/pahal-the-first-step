import type { ApiError } from '@/types/api.types';

export function isApiError(error: unknown): error is ApiError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    'code' in error &&
    'statusCode' in error
  );
}

export function getErrorMessage(error: unknown): string {
  if (isApiError(error)) return error.message;
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  return 'An unexpected error occurred';
}

export function isNetworkError(error: unknown): boolean {
  if (isApiError(error)) return error.statusCode === 0;
  return false;
}

export function isAuthError(error: unknown): boolean {
  if (isApiError(error)) return error.statusCode === 401;
  return false;
}
