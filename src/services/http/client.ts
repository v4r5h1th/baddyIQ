import { ApiError } from '@/services/api/mock-client';
import { tokenStorage, type StoredSession } from '@/services/http/token-storage';
import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';

// Use your machine's LAN IP (not localhost) when testing on a physical device.
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000/api/v1';

interface ApiErrorBody {
  error?: { code?: string; message?: string };
}

let session: StoredSession | null = null;
let onSessionExpired: (() => void) | null = null;
let refreshing: Promise<string | null> | null = null;

export function setSession(next: StoredSession | null) {
  session = next;
}

export function getSession() {
  return session;
}

export function setSessionExpiredHandler(handler: (() => void) | null) {
  onSessionExpired = handler;
}

export const http = axios.create({ baseURL: API_BASE_URL, timeout: 15_000 });

http.interceptors.request.use((config) => {
  if (session?.accessToken) config.headers.set('Authorization', `Bearer ${session.accessToken}`);
  return config;
});

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = session?.refreshToken;
  if (!refreshToken) return null;
  try {
    const { data } = await axios.post(`${API_BASE_URL}/auth/refresh`, { refresh_token: refreshToken });
    const next = { accessToken: data.access_token as string, refreshToken: (data.refresh_token as string) ?? refreshToken };
    session = next;
    await tokenStorage.save(next);
    return next.accessToken;
  } catch {
    return null;
  }
}

http.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiErrorBody>) => {
    const original = error.config as (InternalAxiosRequestConfig & { _retried?: boolean }) | undefined;
    const isAuthCall = original?.url?.startsWith('/auth/');

    if (error.response?.status === 401 && original && !original._retried && !isAuthCall && session) {
      original._retried = true;
      // Single-flight so parallel 401s share one refresh (refresh tokens are single-use).
      refreshing ??= refreshAccessToken().finally(() => {
        refreshing = null;
      });
      const token = await refreshing;
      if (token) {
        original.headers.set('Authorization', `Bearer ${token}`);
        return http(original);
      }
      session = null;
      await tokenStorage.clear();
      onSessionExpired?.();
    }

    const message = error.response
      ? (error.response.data?.error?.message ?? 'Something went wrong. Please try again.')
      : 'Cannot reach the server. Check your connection.';
    return Promise.reject(new ApiError(message, error.response?.status ?? 0));
  },
);
