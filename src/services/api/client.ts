import axios, { AxiosError, AxiosInstance } from 'axios';
import { API_BASE_URL, API_TIMEOUT_MS } from '@constants/config';
import type { ApiError } from '@app-types/epaper';

/**
 * Central axios instance. All ePaper requests go through here so we get
 * one place for base URL, timeouts, and error normalization.
 */
export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT_MS,
  headers: { Accept: 'application/json' },
});

/** Turn any axios failure into a predictable, UI-friendly ApiError. */
export function normalizeError(err: unknown): ApiError {
  if (axios.isAxiosError(err)) {
    const axiosErr = err as AxiosError<{ error?: string }>;
    const isNetwork = !axiosErr.response;
    return {
      isNetwork,
      status: axiosErr.response?.status,
      message: isNetwork
        ? 'No internet connection. Please check your network and retry.'
        : axiosErr.response?.data?.error ??
          `Something went wrong (${axiosErr.response?.status ?? 'unknown'}).`,
    };
  }
  return { isNetwork: false, message: 'An unexpected error occurred.' };
}

// Response interceptor: normalize errors before they reach callers.
apiClient.interceptors.response.use(
  response => response,
  error => Promise.reject(normalizeError(error)),
);
