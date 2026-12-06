/**
 * Capa de servicio para autenticación.
 * Actualmente simula las respuestas asíncronas de Spring Boot;
 * cuando el backend esté listo, solo hay que sustituir el cuerpo de login/register por fetch().
 */

import { auth } from '../state/auth.js';

const MOCK_DELAY_MS = 350;

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildMockJwt(payload) {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = btoa(JSON.stringify({ ...payload, exp: Date.now() + 3600_000 }));
  return `${header}.${body}.mock-signature`;
}

export const authService = {
  /**
   * Inicia sesión con email y contraseña.
   * Contrato esperado de Spring Boot: POST /api/auth/login -> { token, user }
   * @param {{ email: string, password: string }} credentials
   */
  async login({ email, password }) {
    await delay(MOCK_DELAY_MS);

    if (!email?.trim() || !password?.trim()) {
      throw new Error('Debes introducir email y contraseña.');
    }

    // TODO: Reemplazar mock por fetch(`${API_BASE_URL}/api/auth/login`, { method: 'POST', ... })
    const username = email.split('@')[0] || 'usuario';
    const session = {
      token: buildMockJwt({ sub: email, role: 'USER' }),
      user: {
        id: 1,
        username,
        email,
        role: 'USER',
      },
    };

    auth.setSession(session);
    return session;
  },

  /**
   * Registra un nuevo usuario.
   * Contrato esperado de Spring Boot: POST /api/auth/register -> { token, user }
   * @param {{ username: string, email: string, password: string }} data
   */
  async register({ username, email, password }) {
    await delay(MOCK_DELAY_MS);

    if (!username?.trim() || !email?.trim() || !password?.trim()) {
      throw new Error('Todos los campos son obligatorios.');
    }

    // TODO: Reemplazar mock por fetch(`${API_BASE_URL}/api/auth/register`, { method: 'POST', ... })
    const session = {
      token: buildMockJwt({ sub: email, role: 'USER' }),
      user: {
        id: Date.now(),
        username: username.trim(),
        email: email.trim(),
        role: 'USER',
      },
    };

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
