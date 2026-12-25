import axios from 'axios';
import { API_BASE_URL } from '@/constants';
import { useAuthStore } from '@/stores/authStore';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Selipkan Bearer token dari Zustand store ke setiap request
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Kalau token invalid/expired (401), otomatis logout & lempar ke /login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      useAuthStore.getState().clearAuth();
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

/**
 * Menormalkan pesan error dari response kanonik 6-key
 * ({ success, message, data, meta, error: { code, message, details }, requestId })
 * maupun format legacy.
 */
export function getApiErrorMessage(error) {
  if (axios.isAxiosError(error)) {
    const payload = error.response?.data;
    return (
      payload?.error?.details ||
      payload?.error?.message ||
      payload?.details ||
      payload?.message ||
      'Terjadi kesalahan, coba lagi.'
    );
  }
  return 'Terjadi kesalahan, coba lagi.';
}
