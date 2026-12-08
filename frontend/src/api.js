// Base URL read from Vite environment variable (falls back to localhost:5000 for local dev).
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// authHeaders: Builds standard JSON headers and attaches the Bearer JWT token when provided.
export function authHeaders(token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}
