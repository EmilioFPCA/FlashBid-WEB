/**
 * Componente reutilizable para estados de carga, error, vacío y acceso restringido.
 */

export function showLoadingBox(el, message = 'Cargando datos...') {
  el.className = 'card border shadow-sm rounded-3 p-5 text-center text-secondary mb-3';
  el.innerHTML = `
    <div class="spinner-border text-primary-brand mx-auto mb-2" role="status">
      <span class="visually-hidden">Cargando...</span>
    </div>
    <div class="small">${message}</div>`;
}

export function showErrorBox(el, { title = 'Error de conexión', message = '', onRetry } = {}) {
  el.className = 'card border border-danger border-opacity-25 shadow-sm rounded-3 p-5 text-center mb-3';
  el.innerHTML = `
    <div class="text-danger fs-2 mb-2"><i class="bi bi-wifi-off"></i></div>
    <h2 class="h6 fw-bold mb-1">${title}</h2>
    <p class="small text-secondary mb-3">${message}</p>
    ${onRetry ? '<div><button type="button" class="btn btn-primary btn-sm" data-status-retry><i class="bi bi-arrow-clockwise me-1"></i>Reintentar</button></div>' : ''}`;

  if (onRetry) {
    el.querySelector('[data-status-retry]')?.addEventListener('click', onRetry);
  }
}

export function showEmptyBox(el, { icon = 'bi-search', title = 'Sin resultados', message = '', actionHtml = '' } = {}) {
  el.className = 'card border shadow-sm rounded-3 p-5 text-center mb-3';
  el.innerHTML = `
    <div class="text-secondary fs-2 mb-2"><i class="bi ${icon}"></i></div>
    <h2 class="h6 fw-bold mb-1">${title}</h2>
    <p class="small text-secondary ${actionHtml ? 'mb-3' : 'mb-0'}">${message}</p>
    ${actionHtml ? `<div>${actionHtml}</div>` : ''}`;
}

export function showAuthRequiredBox(el, { icon = 'bi-person-lock', title = 'Inicia sesión para continuar', message = '' } = {}) {
  el.className = 'card border shadow-sm rounded-3 p-5 text-center';
  el.innerHTML = `
    <div class="text-primary-brand fs-2 mb-2"><i class="bi ${icon}"></i></div>
    <h2 class="h5 fw-bold mb-1">${title}</h2>
    <p class="small text-secondary mb-3">${message}</p>
    <div><a href="/src/pages/auth/index.html" class="btn btn-primary btn-sm px-4">Ir a Login / Registro</a></div>`;
}
