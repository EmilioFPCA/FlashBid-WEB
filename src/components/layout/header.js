/**
 * Componente Header principal de FlashBid.
 *
 * Uso:
 *   import { renderHeader, initHeader } from './components/layout/header.js';
 *   document.getElementById('app-header').innerHTML = renderHeader({ activePage: 'catalog' });
 *   initHeader({ activePage: 'catalog' });
 */

import { auth } from '../../state/auth.js';
import { authService } from '../../services/authService.js';
import {
  showAuthRequiredAlert,
  showInfoToast,
  showSuccessToast,
} from '../../utils/alerts.js';

// ─── RENDER ──────────────────────────────────────────────────────────────────

/**
 * @param {Object} options
 * @param {string} [options.activePage=''] - ID de la página activa para marcar el nav-link.
 *   Valores: 'catalog' | 'my-bids' | 'my-auctions' | 'watchlist' | 'admin'
 * @returns {string} HTML del header listo para inyectar.
 */
export function renderHeader({ activePage = '' } = {}) {
  const loggedIn = auth.isLoggedIn;

  const links = [
    { id: 'dashboard',   href: '/src/pages/dashboard/index.html', icon: 'bi-speedometer2', label: 'Dashboard',     protected: true  },
    { id: 'catalog',     href: '/index.html',                    icon: 'bi-grid',        label: 'Catálogo',      protected: false },
    { id: 'my-bids',     href: '/my-bids.html',                   icon: 'bi-hammer',      label: 'Mis Pujas',     protected: true  },
    { id: 'my-auctions', href: '/my-auctions.html',               icon: 'bi-tag',         label: 'Mis Subastas',  protected: true  },
    { id: 'watchlist',   href: '/watchlist.html',                  icon: 'bi-heart',       label: 'Watchlist',     protected: true  },
    { id: 'admin',       href: '/admin.html',                      icon: 'bi-shield-lock', label: 'Admin',         protected: true  },
  ];

  // Si no está logueado, no mostramos secciones ni barra de búsqueda: solo logo + Iniciar sesión/Registrarse
  const navLinks = loggedIn
    ? links
        .map(({ id, href, icon, label, badge, protected: needsAuth }) => {
          const isActive = id === activePage;
          const guardAttr = needsAuth && !loggedIn ? ' data-auth-guard="true"' : '';
          return `
            <li class="nav-item">
              <a
                class="nav-link text-nowrap${isActive ? ' active' : ''}"
                href="${href}"
                ${guardAttr}
              ><i class="bi ${icon} me-1"></i>${label}${
                badge ? `<span class="badge rounded-pill bg-warning text-dark ms-1">${badge}</span>` : ''
              }</a>
            </li>`;
        })
        .join('')
    : '';

  // Botones de autenticación (derecha del navbar)
  // Sin login: desplegable "Entrar" con opción debug directo o ir a la página de Login/Registro
  // Con login: botón "Publicar", usuario y "Salir"
  const authZone = loggedIn
    ? `<a href="/my-auctions.html?new=1" class="btn btn-flash btn-sm text-nowrap">
         <i class="bi bi-plus-lg me-1"></i>Publicar
       </a>
       <a href="/profile.html" class="navbar-text text-white text-decoration-none small text-nowrap d-none d-xxl-inline" title="Mi perfil y saldo">
         <i class="bi bi-person-circle me-1"></i>${auth.username}
       </a>
       <button type="button" class="btn btn-outline-light btn-sm text-nowrap" id="btn-logout">Salir</button>`
    : `<div class="dropdown">
         <button
           class="btn btn-outline-light btn-sm dropdown-toggle text-nowrap"
           type="button"
           id="authDropdownBtn"
           data-bs-toggle="dropdown"
           aria-expanded="false"
         >
           Iniciar sesión
         </button>
         <ul class="dropdown-menu dropdown-menu-end shadow-sm" aria-labelledby="authDropdownBtn">
           <li>
             <button type="button" class="dropdown-item text-danger fw-semibold" id="btn-dropdown-debug-login">
               <i class="bi bi-bug me-2"></i>Login User 1 (@andres_dev)
             </button>
           </li>
           <li>
             <button type="button" class="dropdown-item text-danger fw-semibold" id="btn-dropdown-debug-login-2">
               <i class="bi bi-bug me-2"></i>Login User 2 (@dev_marta)
             </button>
           </li>
           <li>
             <button type="button" class="dropdown-item text-danger fw-semibold" id="btn-dropdown-debug-admin">
               <i class="bi bi-shield-lock me-2"></i>Login Admin (@admin)
             </button>
           </li>
           <li><hr class="dropdown-divider"></li>
           <li>
             <a class="dropdown-item" href="/src/pages/auth/index.html">
               <i class="bi bi-box-arrow-in-right me-2"></i>Ir a Login / Registro
             </a>
           </li>
         </ul>
       </div>`;

  // Botón de debug — siempre visible durante desarrollo
  const debugBtn = `
    <button
      type="button"
      id="btn-debug-auth"
      class="btn btn-sm fw-semibold text-nowrap"
      style="background-color:#DC2626;color:#fff;font-size:0.7rem;opacity:0.85;"
      title="Debug: simula login/logout"
    >
      <i class="bi bi-bug me-1"></i>${loggedIn ? 'Desloguear' : 'Loguear'}
    </button>`;

  // Brand link: si no logueado → landing; si logueado → catálogo
  const brandHref = loggedIn ? '/index.html' : '/src/pages/landing/index.html';

  return `
    <nav class="navbar navbar-expand-xl navbar-dark navbar-flash py-2 sticky-top shadow-sm">
      <div class="container">

        <!-- Brand -->
        <a class="navbar-brand fw-bold d-flex align-items-center gap-2" href="${brandHref}">
          <i class="bi bi-lightning-charge-fill text-warning fs-4"></i>
          <span>FlashBid</span>
        </a>

        <!-- Toggler móvil -->
        <button
          class="navbar-toggler border-0"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNavbar"
          aria-controls="mainNavbar"
          aria-expanded="false"
          aria-label="Abrir navegación"
        >
          <span class="navbar-toggler-icon"></span>
        </button>

        <!-- Links + auth -->
        <div class="collapse navbar-collapse" id="mainNavbar">

          ${loggedIn ? `
            <ul class="navbar-nav me-auto mb-2 mb-lg-0">
              ${navLinks}
            </ul>
          ` : ''}

          <!-- Auth + Debug -->
          <div class="d-flex flex-wrap flex-xl-nowrap gap-2 align-items-center flex-shrink-0 ${loggedIn ? '' : 'ms-auto'}">
            ${authZone}
            ${debugBtn}
          </div>

        </div>
      </div>
    </nav>`;
}

// ─── INIT (listeners post-render) ────────────────────────────────────────────

/**
 * Debe llamarse inmediatamente después de inyectar renderHeader().
 * Adjunta todos los event listeners del header.
 *
 * @param {Object} options
 * @param {string} [options.activePage='']       - Página activa actual (para re-render al hacer toggle).
 * @param {Function} [options.onAuthChange]      - Callback llamado tras toggle debug (recibe auth.isLoggedIn).
 */
export function initHeader({ activePage = '', onAuthChange } = {}) {
  // ── Login directo desde desplegable (Debug USER / ADMIN) ──────────────────
  document.getElementById('btn-dropdown-debug-login')?.addEventListener('click', () => {
    authService.loginAsDebug('USER');
    document.getElementById('app-header').innerHTML = renderHeader({ activePage });
    initHeader({ activePage, onAuthChange });
    showSuccessToast(`Sesión iniciada como ${auth.username}`);
    onAuthChange?.(auth.isLoggedIn);
  });

  document.getElementById('btn-dropdown-debug-login-2')?.addEventListener('click', () => {
    authService.loginAsDebug('USER2');
    document.getElementById('app-header').innerHTML = renderHeader({ activePage });
    initHeader({ activePage, onAuthChange });
    showSuccessToast(`Sesión iniciada como ${auth.username}`);
    onAuthChange?.(auth.isLoggedIn);
  });

  document.getElementById('btn-dropdown-debug-admin')?.addEventListener('click', () => {
    authService.loginAsDebug('ADMIN');
    document.getElementById('app-header').innerHTML = renderHeader({ activePage });
    initHeader({ activePage, onAuthChange });
    showSuccessToast(`Sesión iniciada como ${auth.username} (ADMIN)`);
    onAuthChange?.(auth.isLoggedIn);
  });

  // ── Botón debug ──────────────────────────────────────────────────────────
  document.getElementById('btn-debug-auth')?.addEventListener('click', () => {
    if (auth.isLoggedIn) {
      authService.logout();
      showInfoToast('Sesión cerrada');
    } else {
      authService.loginAsDebug();
      showSuccessToast(`Sesión iniciada como ${auth.username}`);
    }
    // Re-renderiza el header con el nuevo estado
    document.getElementById('app-header').innerHTML = renderHeader({ activePage });
    // Vuelve a adjuntar listeners sobre el nuevo DOM
    initHeader({ activePage, onAuthChange });
    // Callback opcional (p.ej. para que main.js reaccione)
    onAuthChange?.(auth.isLoggedIn);
  });

  // ── Botón logout ─────────────────────────────────────────────────────────
  document.getElementById('btn-logout')?.addEventListener('click', () => {
    authService.logout();
    document.getElementById('app-header').innerHTML = renderHeader({ activePage });
    initHeader({ activePage, onAuthChange });
    showInfoToast('Has cerrado sesión');
    onAuthChange?.(auth.isLoggedIn);
  });

  // ── Guard en nav-links protegidos ────────────────────────────────────────
  document.querySelectorAll('[data-auth-guard="true"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      showAuthRequiredAlert();
    });
  });
}
