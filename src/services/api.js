import { auth } from '../state/auth.js';

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';

/**
 * Realiza una petición HTTP a la API de FlashBid enviando el JWT si existe.
 * Lanza un Error con mensaje legible si falla la red o el servidor responde >= 400.
 */
export async function apiFetch(path, options = {}) {
  const url = `${API_BASE_URL}${path}`;
  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...auth.getAuthHeaders(),
    ...(options.headers || {}),
  };

  let response;
  try {
    response = await fetch(url, { ...options, headers });
  } catch {
    throw new Error('No se pudo conectar con el servidor de FlashBid (¿está arrancada la API en localhost:8080?).');
  }

  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json') || contentType.includes('application/problem+json');
  const body = isJson ? await response.json().catch(() => null) : await response.text().catch(() => '');

  if (!response.ok) {
    if (response.status === 401 && auth.token) {
      auth.logout();
    }
    const message =
      (body && typeof body === 'object' && (body.detail || body.message || body.title)) ||
      (typeof body === 'string' && body.trim()) ||
      (response.status === 401
        ? 'Tu sesión ha caducado o no es válida. Inicia sesión de nuevo.'
        : `Error HTTP ${response.status}`);
    const err = new Error(message);
    err.status = response.status;
    throw err;
  }

  return body;
}
