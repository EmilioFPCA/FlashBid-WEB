/**
 * Capa de servicio para autenticación conectada a la API Spring Boot.
 */

import { auth } from '../state/auth.js';
import { apiFetch } from './api.js';

function buildMockJwt(payload) {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = btoa(JSON.stringify({ ...payload, exp: Date.now() + 3600_000 }));
  return `${header}.${body}.mock-signature`;
}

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
   * Simula un login rápido para el botón de debug en desarrollo.
   * @param {'USER'|'USER2'|'ADMIN'} [profile='USER']
   */
  loginAsDebug(profile = 'USER') {
    const profiles = {
      ADMIN: {
        id: 1,
        username: 'admin',
        email: 'admin@flashbid.es',
        role: 'ADMIN',
      },
      USER: {
        id: 2,
        username: 'andres_dev',
        email: 'andres@flashbid.es',
        role: 'USER',
      },
      USER2: {
        id: 3,
        username: 'dev_marta',
        email: 'marta@flashbid.es',
        role: 'USER',
      },
    };
    const user = profiles[profile] ?? profiles.USER;
    const token = buildMockJwt({ sub: user.email, role: user.role });
    auth.setSession({ token, user });
    return { token, user };
  },

  logout() {
    auth.logout();
  },
};
