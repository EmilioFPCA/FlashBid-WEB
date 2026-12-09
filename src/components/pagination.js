/**
 * Componente reutilizable de paginación Bootstrap 5.
 * @param {number} currentPage - Página actual (base 0)
 * @param {number} totalPages - Total de páginas
 * @returns {string} HTML de elementos <li> para <ul class="pagination">
 */
export function renderPagination(currentPage, totalPages) {
  if (totalPages <= 1) return '';

  const prevDisabled = currentPage === 0 ? 'disabled' : '';
  const nextDisabled = currentPage >= totalPages - 1 ? 'disabled' : '';

  let html = `
    <li class="page-item ${prevDisabled}">
      <button type="button" class="page-link" data-page="${currentPage - 1}">Anterior</button>
    </li>`;

  for (let i = 0; i < totalPages; i++) {
    html += `
      <li class="page-item ${i === currentPage ? 'active' : ''}">
        <button type="button" class="page-link" data-page="${i}">${i + 1}</button>
      </li>`;
  }

  html += `
    <li class="page-item ${nextDisabled}">
      <button type="button" class="page-link" data-page="${currentPage + 1}">Siguiente</button>
    </li>`;

  return html;
}
