/**
 * Gestión de sesión en cliente (persiste en localStorage entre páginas).
 * Estructura preparada para trabajar con tokens JWT de Spring Boot.
 */

const TOKEN_KEY = 'flashbid_token';
const USER_KEY = 'flashbid_user';

function readStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export const auth = {
  get token() {
    return localStorage.getItem(TOKEN_KEY);
  },

  get user() {
    return readStoredUser();
  },

  get isLoggedIn() {
    return Boolean(this.token && this.user);
  },

  get username() {
    return this.user?.username ?? '';
  },

  get isAdmin() {
    return this.user?.role === 'ADMIN';
  },

  /**
   * Guarda la sesión devuelta por el backend (o por el mock en desarrollo).
   * @param {{ token: string, user: { id: number, username: string, email: string, role: 'USER'|'ADMIN' } }} session
   */
  setSession({ token, user }) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },

  /**
   * Cierra la sesión limpiando token y datos de usuario.
   */
  logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },

  /**
   * Devuelve la cabecera Authorization lista para peticiones fetch a Spring Boot.
   * @returns {Record<string, string>}
   */
  getAuthHeaders() {
    return this.token ? { Authorization: `Bearer ${this.token}` } : {};
  },
};
