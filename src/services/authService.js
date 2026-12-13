/**
 * Capa de servicio para autenticación JWT conectada a la API Spring Boot.
 */

import { auth } from '../state/auth.js';
import { apiFetch } from './api.js';

const DEBUG_CREDENTIALS = {
  ADMIN: { email: 'admin@flashbid.es', password: 'admin123' },
  USER:  { email: 'andres@flashbid.es', password: '1234' },
  USER2: { email: 'marta@flashbid.es', password: '1234' },
};

export const authService = {
  /**
   * Inicia sesión con email y contraseña contra POST /api/v1/auth/login.
   * @param {{ email: string, password: string }} credentials
   */
  async login({ email, password }) {
    if (!email?.trim() || !password?.trim()) {
      throw new Error('Debes introducir email y contraseña.');
    }

    const session = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: email.trim(),
        password,
      }),
    });

    auth.setSession(session);
    return session;
  },

  /**
   * Registra un nuevo usuario contra POST /api/v1/auth/register.
   * @param {{ username: string, email: string, password: string }} data
   */
  async register({ username, email, password }) {
    if (!username?.trim() || !email?.trim() || !password?.trim()) {
      throw new Error('Todos los campos son obligatorios.');
    }

    const session = await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        username: username.trim(),
        email: email.trim(),
        password,
        bio: null,
        avatarUrl: null,
      }),
    });

    auth.setSession(session);
    return session;
  },

  /**
   * Acceso rápido de desarrollo que solicita un JWT real a la API con usuarios de prueba.
   * @param {'USER'|'USER2'|'ADMIN'} [profile='USER']
   */
  async loginAsDebug(profile = 'USER') {
    const creds = DEBUG_CREDENTIALS[profile] ?? DEBUG_CREDENTIALS.USER;
    return this.login(creds);
  },

  logout() {
    auth.logout();
  },
};
