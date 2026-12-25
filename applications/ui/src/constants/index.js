export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  'http://localhost:5000';

export const AUTH_STORAGE_KEY = 'pixtale-auth';
export const HEADER_REQUEST_ID = 'X-Request-Id';
