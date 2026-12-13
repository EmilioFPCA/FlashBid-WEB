import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import 'animate.css';
import '../../styles/custom.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

import { renderHeader, initHeader } from '../../components/layout/header.js';
import { renderFooter } from '../../components/layout/footer.js';
import { auth } from '../../state/auth.js';
import { auctionService } from '../../services/auctionService.js';
import { userService } from '../../services/userService.js';
import { getRemainingSeconds } from '../../components/auctionCard.js';
import { formatCurrency } from '../../utils/formatters.js';
import {
  showConfirmAlert,
  showErrorAlert,
  showSuccessToast,
} from '../../utils/alerts.js';

const DEFAULT_IMG =
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=200&q=80';

const state = {
  categories: [],
  users: [],
  auctions: [],
  auctionStatusFilter: '',
  auctionSearch: '',
};

function mountHeader() {
  document.getElementById('app-header').innerHTML = renderHeader({ activePage: 'admin' });
  initHeader({
    activePage: 'admin',
    onAuthChange: () => loadAdminData(),
  });
}

mountHeader();
document.getElementById('app-footer').innerHTML = renderFooter();

async function loadAdminData() {
  const statusBox = document.getElementById('admin-status-box');
  const contentBox = document.getElementById('admin-content');

  if (!auth.isLoggedIn || !auth.isAdmin) {
    contentBox.classList.add('d-none');
    statusBox.className = 'card border shadow-sm rounded-3 p-5 text-center';
    statusBox.innerHTML = `
      <div class="text-danger fs-2 mb-2"><i class="bi bi-shield-lock"></i></div>
      <h2 class="h5 fw-bold mb-1">Acceso restringido a administradores</h2>
      <p class="small text-secondary mb-3">Inicia sesión con una cuenta de rol ADMIN para gestionar categorías y usuarios.</p>
      <div><a href="/index.html" class="btn btn-primary btn-sm px-4">Volver al catálogo</a></div>`;
    return;
  }

  try {
    const [categories, users, auctions] = await Promise.all([
      auctionService.getCategories(),
      userService.getAll(),
      auctionService.getAuctions({ status: '' }),
    ]);
    state.categories = categories;
    state.users = users;
    state.auctions = auctions;

    document.getElementById('admin-tab-cat-count').textContent = String(categories.length);
    document.getElementById('admin-tab-users-count').textContent = String(users.length);
    document.getElementById('admin-tab-auctions-count').textContent = String(auctions.length);

    statusBox.classList.add('d-none');
    contentBox.classList.remove('d-none');
    renderCategories();
    renderUsers();
    renderAuctions();
  } catch (err) {
    contentBox.classList.add('d-none');
    statusBox.className = 'card border border-danger border-opacity-25 shadow-sm rounded-3 p-5 text-center';
    statusBox.innerHTML = `
      <div class="text-danger fs-2 mb-2"><i class="bi bi-wifi-off"></i></div>
      <h2 class="h5 fw-bold mb-1">No se pudo cargar el panel de administración</h2>
      <p class="small text-secondary mb-3">${err.message}</p>
      <div><button type="button" class="btn btn-primary btn-sm" id="btn-retry-admin">Reintentar</button></div>`;
    document.getElementById('btn-retry-admin')?.addEventListener('click', loadAdminData);
    showErrorAlert('Error en panel de administración', err.message);
  }
}

function renderCategories() {
  const tbody = document.getElementById('admin-categories-tbody');
  tbody.innerHTML = state.categories
    .map(
      (c) => `
      <tr>
        <td class="font-mono-tabular small text-secondary">#${c.id}</td>
        <td class="fw-semibold">${c.name}</td>
        <td class="small text-secondary">${c.description || '—'}</td>
        <td class="text-end text-nowrap">
          <div class="d-inline-flex gap-1">
            <button type="button" class="btn btn-outline-primary btn-sm" data-edit-cat="${c.id}" title="Editar">
              <i class="bi bi-pencil"></i>
            </button>
            <button type="button" class="btn btn-outline-danger btn-sm" data-delete-cat="${c.id}" title="Eliminar">
              <i class="bi bi-trash"></i>
            </button>
          </div>
        </td>
      </tr>`
    )
    .join('');
}

function renderUsers() {
  const tbody = document.getElementById('admin-users-tbody');
  tbody.innerHTML = state.users
    .map((u) => {
      const isSelf = Number(u.id) === Number(auth.user?.id);
      const statusBadge = u.active
        ? '<span class="badge bg-success bg-opacity-10 text-success">Activa</span>'
        : '<span class="badge bg-secondary bg-opacity-10 text-secondary">Desactivada</span>';
      const actionBtn = isSelf
        ? '<span class="small text-secondary">Tu cuenta</span>'
        : `<button type="button" class="btn ${u.active ? 'btn-outline-danger' : 'btn-outline-success'} btn-sm" data-toggle-user="${u.id}" data-next-active="${!u.active}">
             ${u.active ? 'Desactivar' : 'Activar'}
           </button>`;

      return `
        <tr>
          <td class="font-mono-tabular small text-secondary">#${u.id}</td>
          <td class="fw-semibold">@${u.username}</td>
          <td class="small text-secondary">${u.email}</td>
          <td><span class="badge ${u.role === 'ADMIN' ? 'bg-danger bg-opacity-10 text-danger' : 'bg-primary bg-opacity-10 text-primary-brand'}">${u.role}</span></td>
          <td class="font-mono-tabular small">${formatCurrency(Number(u.balance ?? 0))}</td>
          <td>${statusBadge}</td>
          <td class="text-end text-nowrap">${actionBtn}</td>
        </tr>`;
    })
    .join('');
}

function getEffectiveAuctionStatus(a) {
  return a.status === 'ACTIVE' && getRemainingSeconds(a) <= 0 ? 'ENDED' : a.status;
}

function renderAuctions() {
  const tbody = document.getElementById('admin-auctions-tbody');
  const countEl = document.getElementById('admin-auctions-count');
  if (!tbody) return;

  const query = state.auctionSearch.trim().toLowerCase();
  const filtered = state.auctions.filter((a) => {
    const effStatus = getEffectiveAuctionStatus(a);
    if (state.auctionStatusFilter && effStatus !== state.auctionStatusFilter) return false;
    if (query) {
      const hay = `${a.title || ''} ${a.sellerUsername || ''} ${a.categoryName || ''}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  if (countEl) countEl.textContent = `${filtered.length} subastas`;

  if (!filtered.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="text-center text-secondary small py-4">
          No hay subastas que coincidan con el filtro actual.
        </td>
      </tr>`;
    return;
  }

  const badgeMap = {
    DRAFT: '<span class="badge bg-warning bg-opacity-25 text-dark">BORRADOR</span>',
    ACTIVE: '<span class="badge bg-danger bg-opacity-10 text-danger">EN VIVO</span>',
    SCHEDULED: '<span class="badge bg-info bg-opacity-10 text-info">PROGRAMADA</span>',
    ENDED: '<span class="badge bg-secondary bg-opacity-10 text-secondary">FINALIZADA</span>',
    CANCELLED: '<span class="badge bg-dark bg-opacity-10 text-dark">CANCELADA</span>',
  };

  tbody.innerHTML = filtered
    .map((a) => {
      const effStatus = getEffectiveAuctionStatus(a);
      const img = a.imageUrl || DEFAULT_IMG;
      const canCancel = effStatus === 'ACTIVE' || effStatus === 'SCHEDULED';
      const cancelBtn = canCancel
        ? `<button type="button" class="btn btn-outline-danger btn-sm" data-admin-cancel-auction="${a.id}" title="Cancelar subasta y devolver pujas">
             <i class="bi bi-x-octagon me-1"></i>Cancelar
           </button>`
        : '';
      const deleteBtn =
        effStatus === 'DRAFT'
          ? `<button type="button" class="btn btn-outline-danger btn-sm" data-admin-delete-auction="${a.id}" title="Eliminar borrador">
               <i class="bi bi-trash"></i>
             </button>`
          : '';
      const viewBtn =
        effStatus !== 'DRAFT'
          ? `<a href="/auction.html?id=${a.id}" class="btn btn-outline-primary btn-sm" title="Ver sala">
               <i class="bi bi-eye me-1"></i>Ver
             </a>`
          : '';

      return `
        <tr>
          <td class="font-mono-tabular small text-secondary">#${a.id}</td>
          <td>
            <div class="d-flex align-items-center gap-2">
              <img src="${img}" alt="${a.title}" class="rounded border flex-shrink-0" style="width: 40px; height: 40px; object-fit: cover;" />
              <div class="min-w-0">
                <div class="fw-semibold text-truncate" style="max-width: 240px;">${a.title}</div>
                <div class="small text-secondary">${a.categoryName || 'General'}</div>
              </div>
            </div>
          </td>
          <td class="small">@${a.sellerUsername || `user_${a.sellerId}`}</td>
          <td class="font-mono-tabular fw-bold text-nowrap">${formatCurrency(Number(a.currentPrice ?? a.startingPrice ?? 0))}</td>
          <td class="small">${a.bidCount ?? 0}</td>
          <td>${badgeMap[effStatus] || effStatus}</td>
          <td class="text-end text-nowrap">
            <div class="d-inline-flex gap-1">${viewBtn}${cancelBtn}${deleteBtn}</div>
          </td>
        </tr>`;
    })
    .join('');
}

function resetCategoryForm() {
  document.getElementById('cat-form-title').textContent = 'Nueva categoría';
  document.getElementById('cat-edit-id').value = '';
  document.getElementById('cat-name').value = '';
  document.getElementById('cat-description').value = '';
  document.getElementById('btn-cat-cancel').classList.add('d-none');
}

document.getElementById('btn-cat-cancel')?.addEventListener('click', resetCategoryForm);

document.getElementById('admin-category-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const editId = document.getElementById('cat-edit-id').value;
  const name = document.getElementById('cat-name').value.trim();
  const description = document.getElementById('cat-description').value.trim() || null;

  if (!name) {
    showErrorAlert('Nombre obligatorio', 'Introduce un nombre para la categoría.');
    return;
  }

  try {
    if (editId) {
      await auctionService.updateCategory(Number(editId), { name, description });
      showSuccessToast('Categoría actualizada');
    } else {
      await auctionService.createCategory({ name, description });
      showSuccessToast('Categoría creada');
    }
    resetCategoryForm();
    await loadAdminData();
  } catch (err) {
    showErrorAlert('No se pudo guardar la categoría', err.message);
  }
});

document.getElementById('admin-categories-tbody')?.addEventListener('click', async (e) => {
  const editBtn = e.target.closest('[data-edit-cat]');
  if (editBtn) {
    const cat = state.categories.find((c) => Number(c.id) === Number(editBtn.dataset.editCat));
    if (!cat) return;
    document.getElementById('cat-form-title').textContent = `Editar categoría #${cat.id}`;
    document.getElementById('cat-edit-id').value = String(cat.id);
    document.getElementById('cat-name').value = cat.name;
    document.getElementById('cat-description').value = cat.description || '';
    document.getElementById('btn-cat-cancel').classList.remove('d-none');
    return;
  }

  const delBtn = e.target.closest('[data-delete-cat]');
  if (delBtn) {
    const id = Number(delBtn.dataset.deleteCat);
    const res = await showConfirmAlert({
      title: '¿Eliminar categoría?',
      text: 'Solo se puede eliminar si no tiene subastas asociadas.',
      confirmButtonText: 'Sí, eliminar',
      icon: 'warning',
    });
    if (!res.isConfirmed) return;
    try {
      await auctionService.deleteCategory(id);
      showSuccessToast('Categoría eliminada');
      await loadAdminData();
    } catch (err) {
      showErrorAlert('No se pudo eliminar la categoría', err.message);
    }
  }
});

document.getElementById('admin-users-tbody')?.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-toggle-user]');
  if (!btn) return;
  const userId = Number(btn.dataset.toggleUser);
  const nextActive = btn.dataset.nextActive === 'true';

  try {
    await userService.updateStatus(userId, nextActive);
    showSuccessToast(nextActive ? 'Usuario activado' : 'Usuario desactivado');
    await loadAdminData();
  } catch (err) {
    showErrorAlert('No se pudo cambiar el estado del usuario', err.message);
  }
});

document.getElementById('admin-auctions-filters')?.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-admin-auction-status]');
  if (!btn) return;
  state.auctionStatusFilter = btn.dataset.adminAuctionStatus;
  document.querySelectorAll('[data-admin-auction-status]').forEach((b) => {
    b.className = b === btn ? 'btn btn-primary btn-sm' : 'btn btn-outline-primary btn-sm';
  });
  renderAuctions();
});

document.getElementById('admin-auctions-search')?.addEventListener('input', (e) => {
  state.auctionSearch = e.target.value;
  renderAuctions();
});

document.getElementById('admin-auctions-tbody')?.addEventListener('click', async (e) => {
  const cancelBtn = e.target.closest('[data-admin-cancel-auction]');
  if (cancelBtn) {
    const id = Number(cancelBtn.dataset.adminCancelAuction);
    const res = await showConfirmAlert({
      title: `¿Cancelar la subasta #${id}?`,
      text: 'La subasta se cerrará inmediatamente y se devolverá el saldo retenido al líder actual si hubiera pujas.',
      confirmButtonText: 'Sí, cancelar subasta',
      icon: 'warning',
    });
    if (!res.isConfirmed) return;
    try {
      await auctionService.cancelAuction(id);
      showSuccessToast(`Subasta #${id} cancelada y pujas devueltas`);
      await loadAdminData();
    } catch (err) {
      showErrorAlert('No se pudo cancelar la subasta', err.message);
    }
    return;
  }

  const delBtn = e.target.closest('[data-admin-delete-auction]');
  if (!delBtn) return;
  const id = Number(delBtn.dataset.adminDeleteAuction);
  const res = await showConfirmAlert({
    title: `¿Eliminar borrador #${id}?`,
    text: 'Esta acción eliminará el borrador de forma permanente.',
    confirmButtonText: 'Sí, eliminar',
    icon: 'warning',
  });
  if (!res.isConfirmed) return;
  try {
    await auctionService.deleteAuction(id);
    showSuccessToast(`Borrador #${id} eliminado`);
    await loadAdminData();
  } catch (err) {
    showErrorAlert('No se pudo eliminar la subasta', err.message);
  }
});

loadAdminData();
