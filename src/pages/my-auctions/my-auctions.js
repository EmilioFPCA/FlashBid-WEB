import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import 'animate.css';
import '../../styles/custom.css';
import * as bootstrap from 'bootstrap';

import { renderHeader, initHeader } from '../../components/layout/header.js';
import { renderFooter } from '../../components/layout/footer.js';
import { auth } from '../../state/auth.js';
import { auctionService } from '../../services/auctionService.js';
import { uploadService } from '../../services/uploadService.js';
import { getRemainingSeconds } from '../../components/auctionCard.js';
import { calculateMinIncrement, formatCurrency } from '../../utils/formatters.js';
import {
  showConfirmAlert,
  showErrorAlert,
  showSuccessToast,
} from '../../utils/alerts.js';

const DEFAULT_IMG =
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=200&q=80';

const state = {
  auctions: [],
  categories: [],
  statusFilter: '',
  selectedImageFile: null,
  currentImageUrl: null,
  previewObjectUrl: null,
};

const modalEl = document.getElementById('auctionFormModal');
const modal = modalEl ? new bootstrap.Modal(modalEl) : null;

function mountHeader() {
  document.getElementById('app-header').innerHTML = renderHeader({ activePage: 'my-auctions' });
  initHeader({
    activePage: 'my-auctions',
    onAuthChange: () => loadMyAuctions(),
  });
}

mountHeader();
document.getElementById('app-footer').innerHTML = renderFooter();

async function loadMyAuctions() {
  const statusBox = document.getElementById('my-auctions-status');
  const tableWrap = document.getElementById('my-auctions-table-wrap');

  if (!auth.isLoggedIn || !auth.user?.id) {
    tableWrap.classList.add('d-none');
    statusBox.className = 'card border shadow-sm rounded-3 p-5 text-center';
    statusBox.innerHTML = `
      <div class="text-primary-brand fs-2 mb-2"><i class="bi bi-tag"></i></div>
      <h2 class="h5 fw-bold mb-1">Inicia sesión para gestionar tus subastas</h2>
      <p class="small text-secondary mb-3">Podrás crear borradores, publicarlos y ver las pujas recibidas.</p>
      <div><a href="/src/pages/auth/index.html" class="btn btn-primary btn-sm px-4">Ir a Login / Registro</a></div>`;
    return;
  }

  try {
    const [categories, auctions] = await Promise.all([
      auctionService.getCategories(),
      auctionService.getAuctionsBySeller(auth.user.id),
    ]);
    state.categories = categories;
    state.auctions = auctions;
    renderCategoryInputs();
    renderTable();

    const params = new URLSearchParams(window.location.search);
    if (params.get('new') === '1') {
      openCreateModal();
      window.history.replaceState({}, '', '/my-auctions.html');
    }
  } catch (err) {
    tableWrap.classList.add('d-none');
    statusBox.className = 'card border border-danger border-opacity-25 shadow-sm rounded-3 p-5 text-center';
    statusBox.innerHTML = `
      <div class="text-danger fs-2 mb-2"><i class="bi bi-wifi-off"></i></div>
      <h2 class="h5 fw-bold mb-1">No se pudieron cargar tus subastas</h2>
      <p class="small text-secondary mb-3">${err.message}</p>
      <div><button type="button" class="btn btn-primary btn-sm" id="btn-retry-my-auctions">Reintentar</button></div>`;
    document.getElementById('btn-retry-my-auctions')?.addEventListener('click', loadMyAuctions);
    showErrorAlert('Error al cargar tus subastas', err.message);
  }
}

function renderCategoryInputs() {
  const select = document.getElementById('auction-category');
  select.innerHTML = state.categories
    .map((c) => `<option value="${c.id}">${c.name}</option>`)
    .join('');

  const secBox = document.getElementById('auction-secondary-categories');
  secBox.innerHTML = state.categories
    .map(
      (c) => `
      <input type="checkbox" class="btn-check" id="sec-cat-${c.id}" value="${c.id}" data-sec-cat autocomplete="off" />
      <label class="btn btn-outline-secondary btn-sm rounded-pill" for="sec-cat-${c.id}">${c.name}</label>`
    )
    .join('');
}

function resetAuctionImageState(existingUrl = null) {
  if (state.previewObjectUrl) {
    URL.revokeObjectURL(state.previewObjectUrl);
    state.previewObjectUrl = null;
  }
  state.selectedImageFile = null;
  state.currentImageUrl = existingUrl || null;
  const fileInput = document.getElementById('auction-image-file');
  if (fileInput) fileInput.value = '';
  syncImageMetaUI();
}

function handleAuctionImageSelection(file) {
  if (!file) return;
  try {
    uploadService.validateImage(file);
  } catch (err) {
    showErrorAlert('Imagen no válida', err.message);
    return;
  }
  if (state.previewObjectUrl) {
    URL.revokeObjectURL(state.previewObjectUrl);
  }
  state.selectedImageFile = file;
  state.previewObjectUrl = URL.createObjectURL(file);
  syncImageMetaUI();
  updateLivePreview();
}

function syncImageMetaUI() {
  const metaBox = document.getElementById('auction-image-meta');
  const filenameEl = document.getElementById('auction-image-filename');
  if (!metaBox || !filenameEl) return;

  if (state.selectedImageFile) {
    const sizeKb = Math.max(1, Math.round(state.selectedImageFile.size / 1024));
    filenameEl.innerHTML = `<i class="bi bi-image me-1 text-primary-brand"></i>${state.selectedImageFile.name} (${sizeKb} KB)`;
    metaBox.classList.remove('d-none');
  } else if (state.currentImageUrl) {
    filenameEl.innerHTML = `<i class="bi bi-image me-1 text-primary-brand"></i>Imagen actual guardada`;
    metaBox.classList.remove('d-none');
  } else {
    metaBox.classList.add('d-none');
  }
}

function updateLivePreview() {
  const title = document.getElementById('auction-title').value.trim() || 'Título de tu subasta';
  const subtitle = document.getElementById('auction-subtitle').value.trim() || 'Subtítulo breve del producto';
  const price = Math.max(0, Number(document.getElementById('auction-price').value) || 0);
  const mins = Math.min(15, Math.max(1, Number(document.getElementById('auction-duration').value) || 10));
  const imgUrl = state.previewObjectUrl || state.currentImageUrl || DEFAULT_IMG;
  const catId = document.getElementById('auction-category').value;
  const primaryCat = state.categories.find((c) => String(c.id) === String(catId));
  const minInc = price > 0 ? calculateMinIncrement(price) : 0.1;

  document.getElementById('preview-title').textContent = title;
  document.getElementById('preview-subtitle').textContent = subtitle;
  document.getElementById('preview-price').textContent = formatCurrency(price);
  document.getElementById('preview-min-inc').textContent = `+${formatCurrency(minInc)}`;
  document.getElementById('preview-min-inc-hint').textContent = `Incremento mínimo (1 %): ${formatCurrency(minInc)}`;
  document.getElementById('preview-timer').innerHTML =
    `<i class="bi bi-stopwatch me-1"></i>${String(mins).padStart(2, '0')}:00`;
  document.getElementById('preview-category').textContent = primaryCat?.name || 'Categoría';
  document.getElementById('preview-image').src = imgUrl;

  const selectedSecNames = [...document.querySelectorAll('[data-sec-cat]:checked')]
    .filter((cb) => cb.value !== String(catId))
    .map((cb) => state.categories.find((c) => String(c.id) === cb.value)?.name)
    .filter(Boolean);

  document.getElementById('preview-sec-categories').innerHTML = selectedSecNames
    .map((name) => `<span class="badge bg-light text-secondary border fw-normal">${name}</span>`)
    .join('');
}

function renderTable() {
  const statusBox = document.getElementById('my-auctions-status');
  const tableWrap = document.getElementById('my-auctions-table-wrap');
  const tbody = document.getElementById('my-auctions-tbody');
  const countEl = document.getElementById('my-auctions-count');

  const getEffectiveStatus = (a) =>
    a.status === 'ACTIVE' && getRemainingSeconds(a) <= 0 ? 'ENDED' : a.status;

  const items = state.statusFilter
    ? state.auctions.filter((a) => getEffectiveStatus(a) === state.statusFilter)
    : state.auctions;

  countEl.textContent = `${items.length} subastas`;

  if (!items.length) {
    tableWrap.classList.add('d-none');
    statusBox.className = 'card border shadow-sm rounded-3 p-5 text-center';
    statusBox.innerHTML = `
      <div class="text-secondary fs-2 mb-2"><i class="bi bi-inbox"></i></div>
      <h2 class="h6 fw-bold mb-1">No tienes subastas en este estado</h2>
      <p class="small text-secondary mb-0">Pulsa <strong>Nueva subasta</strong> para crear un borrador.</p>`;
    return;
  }

  statusBox.classList.add('d-none');
  tableWrap.classList.remove('d-none');

  const badgeMap = {
    DRAFT: '<span class="badge bg-warning bg-opacity-25 text-dark">DRAFT</span>',
    ACTIVE: '<span class="badge bg-danger bg-opacity-10 text-danger">EN VIVO</span>',
    SCHEDULED: '<span class="badge bg-info bg-opacity-10 text-info">PROGRAMADA</span>',
    ENDED: '<span class="badge bg-secondary bg-opacity-10 text-secondary">FINALIZADA</span>',
  };

  tbody.innerHTML = items
    .map((a) => {
      const img = a.imageUrl || DEFAULT_IMG;
      const effectiveStatus = getEffectiveStatus(a);
      const isDraft = effectiveStatus === 'DRAFT';
      const actions = isDraft
        ? `
          <button type="button" class="btn btn-flash btn-sm" data-publish-id="${a.id}" title="Publicar en directo">
            <i class="bi bi-broadcast me-1"></i>Publicar
          </button>
          <button type="button" class="btn btn-outline-primary btn-sm" data-edit-id="${a.id}" title="Editar borrador">
            <i class="bi bi-pencil"></i>
          </button>
          <button type="button" class="btn btn-outline-danger btn-sm" data-delete-id="${a.id}" title="Eliminar borrador">
            <i class="bi bi-trash"></i>
          </button>`
        : `
          <a href="/auction.html?id=${a.id}" class="btn btn-outline-primary btn-sm">
            <i class="bi bi-eye me-1"></i>Ver sala
          </a>`;

      return `
        <tr>
          <td>
            <div class="d-flex align-items-center gap-2">
              <img src="${img}" alt="${a.title}" class="rounded border flex-shrink-0" style="width: 44px; height: 44px; object-fit: cover;" />
              <div class="min-w-0">
                <div class="fw-semibold text-truncate" style="max-width: 240px;">${a.title}</div>
                <div class="small text-secondary text-truncate" style="max-width: 240px;">${a.subtitle || '—'}</div>
              </div>
            </div>
          </td>
          <td class="small">${a.categoryName || 'General'}</td>
          <td class="font-mono-tabular fw-bold text-nowrap">${formatCurrency(Number(a.currentPrice ?? a.startingPrice ?? 0))}</td>
          <td class="small">${a.bidCount ?? 0}</td>
          <td>${badgeMap[effectiveStatus] || effectiveStatus}</td>
          <td class="text-end text-nowrap">
            <div class="d-inline-flex gap-1">${actions}</div>
          </td>
        </tr>`;
    })
    .join('');
}

function openCreateModal() {
  document.getElementById('auctionFormModalLabel').innerHTML =
    '<i class="bi bi-lightning-charge-fill text-warning me-2"></i>Nueva subasta (Borrador)';
  document.getElementById('auction-edit-id').value = '';
  document.getElementById('auction-form').reset();
  document.getElementById('auction-price').value = '20';
  document.getElementById('auction-duration').value = '10';
  document.querySelectorAll('[data-sec-cat]').forEach((cb) => (cb.checked = false));
  resetAuctionImageState(null);
  updateLivePreview();
  modal?.show();
}

function openEditModal(auction) {
  document.getElementById('auctionFormModalLabel').innerHTML =
    `<i class="bi bi-pencil-square text-warning me-2"></i>Editar borrador #${auction.id}`;
  document.getElementById('auction-edit-id').value = String(auction.id);
  document.getElementById('auction-title').value = auction.title || '';
  document.getElementById('auction-subtitle').value = auction.subtitle || '';
  document.getElementById('auction-description').value = auction.description || '';
  document.getElementById('auction-price').value = Number(auction.startingPrice ?? 20);
  document.getElementById('auction-duration').value = Math.max(1, Math.round((auction.durationSeconds || 600) / 60));
  resetAuctionImageState(auction.imageUrl || null);
  document.getElementById('auction-category').value = String(auction.categoryId);

  const secNames = new Set((auction.secondaryCategoryNames || []).map((n) => n.toLowerCase()));
  document.querySelectorAll('[data-sec-cat]').forEach((cb) => {
    const cat = state.categories.find((c) => String(c.id) === cb.value);
    cb.checked = cat ? secNames.has(cat.name.toLowerCase()) : false;
  });

  updateLivePreview();
  modal?.show();
}

// Selector y drag & drop de imagen
const dropzone = document.getElementById('auction-upload-dropzone');
const imageFileInput = document.getElementById('auction-image-file');

dropzone?.addEventListener('click', () => imageFileInput?.click());
imageFileInput?.addEventListener('change', (e) => {
  handleAuctionImageSelection(e.target.files?.[0]);
});

dropzone?.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropzone.classList.add('is-dragover');
});
dropzone?.addEventListener('dragleave', () => {
  dropzone.classList.remove('is-dragover');
});
dropzone?.addEventListener('drop', (e) => {
  e.preventDefault();
  dropzone.classList.remove('is-dragover');
  handleAuctionImageSelection(e.dataTransfer?.files?.[0]);
});

document.getElementById('btn-clear-auction-image')?.addEventListener('click', () => {
  resetAuctionImageState(null);
  updateLivePreview();
});

// Vista previa en tiempo real + presets de duración
document.getElementById('auction-form')?.addEventListener('input', updateLivePreview);
document.getElementById('auction-form')?.addEventListener('change', updateLivePreview);
document.querySelectorAll('[data-duration-preset]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.getElementById('auction-duration').value = btn.dataset.durationPreset;
    updateLivePreview();
  });
});

// ─── EVENTOS ─────────────────────────────────────────────────────────────────

document.getElementById('btn-open-new-auction')?.addEventListener('click', () => {
  if (!auth.isLoggedIn) {
    window.location.href = '/src/pages/auth/index.html';
    return;
  }
  openCreateModal();
});

document.getElementById('my-auctions-filters')?.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-status-filter]');
  if (!btn) return;
  state.statusFilter = btn.dataset.statusFilter;
  document.querySelectorAll('[data-status-filter]').forEach((b) => {
    b.className = b === btn ? 'btn btn-primary' : 'btn btn-outline-primary';
  });
  renderTable();
});

document.getElementById('auction-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const editId = document.getElementById('auction-edit-id').value;
  const title = document.getElementById('auction-title').value.trim();
  const startingPrice = Number(document.getElementById('auction-price').value);
  const durationMinutes = Number(document.getElementById('auction-duration').value);
  const categoryId = Number(document.getElementById('auction-category').value);

  if (!title) {
    showErrorAlert('Título obligatorio', 'Introduce un título para tu subasta.');
    return;
  }
  if (!startingPrice || startingPrice <= 0) {
    showErrorAlert('Precio no válido', 'El precio de salida debe ser mayor que 0 €.');
    return;
  }
  if (!durationMinutes || durationMinutes < 1 || durationMinutes > 15) {
    showErrorAlert('Duración no válida', 'La duración debe estar entre 1 y 15 minutos.');
    return;
  }

  const secondaryCategoryIds = [...document.querySelectorAll('[data-sec-cat]:checked')]
    .map((cb) => Number(cb.value))
    .filter((id) => id !== categoryId);

  const saveBtn = document.getElementById('btn-save-auction');
  const originalBtnHtml = saveBtn ? saveBtn.innerHTML : '';

  try {
    if (saveBtn) {
      saveBtn.disabled = true;
      saveBtn.innerHTML = state.selectedImageFile
        ? '<span class="spinner-border spinner-border-sm me-2" role="status"></span>Subiendo imagen...'
        : '<span class="spinner-border spinner-border-sm me-2" role="status"></span>Guardando...';
    }

    let finalImageUrl = state.currentImageUrl;
    if (state.selectedImageFile) {
      const uploaded = await uploadService.uploadImage(state.selectedImageFile);
      finalImageUrl = uploaded.url;
    }

    const payload = {
      title,
      subtitle: document.getElementById('auction-subtitle').value.trim() || null,
      description: document.getElementById('auction-description').value.trim() || null,
      imageUrl: finalImageUrl || null,
      startingPrice,
      durationSeconds: durationMinutes * 60,
      startsAt: null,
      sellerId: auth.user.id,
      categoryId,
      secondaryCategoryIds,
    };

    if (editId) {
      await auctionService.updateAuction(Number(editId), payload);
      showSuccessToast('Borrador actualizado');
    } else {
      await auctionService.createAuction(payload);
      showSuccessToast('Borrador creado correctamente');
    }
    resetAuctionImageState(null);
    modal?.hide();
    await loadMyAuctions();
  } catch (err) {
    showErrorAlert('No se pudo guardar la subasta', err.message);
  } finally {
    if (saveBtn) {
      saveBtn.disabled = false;
      saveBtn.innerHTML = originalBtnHtml;
    }
  }
});

document.getElementById('my-auctions-tbody')?.addEventListener('click', async (e) => {
  const pubBtn = e.target.closest('[data-publish-id]');
  if (pubBtn) {
    const id = Number(pubBtn.dataset.publishId);
    const res = await showConfirmAlert({
      title: '¿Publicar subasta ahora?',
      text: 'Una vez en directo no podrás editarla ni borrarla hasta que finalice.',
      confirmButtonText: 'Sí, publicar',
      icon: 'question',
    });
    if (!res.isConfirmed) return;
    try {
      await auctionService.publishAuction(id);
      showSuccessToast(`Subasta #${id} publicada en directo`);
      await loadMyAuctions();
    } catch (err) {
      showErrorAlert('No se pudo publicar', err.message);
    }
    return;
  }

  const editBtn = e.target.closest('[data-edit-id]');
  if (editBtn) {
    const auction = state.auctions.find((a) => Number(a.id) === Number(editBtn.dataset.editId));
    if (auction) openEditModal(auction);
    return;
  }

  const delBtn = e.target.closest('[data-delete-id]');
  if (delBtn) {
    const id = Number(delBtn.dataset.deleteId);
    const res = await showConfirmAlert({
      title: '¿Eliminar borrador?',
      text: 'Esta acción eliminará el borrador de forma permanente.',
      confirmButtonText: 'Sí, eliminar',
      icon: 'warning',
    });
    if (!res.isConfirmed) return;
    try {
      await auctionService.deleteAuction(id);
      showSuccessToast('Borrador eliminado');
      await loadMyAuctions();
    } catch (err) {
      showErrorAlert('No se pudo eliminar', err.message);
    }
  }
});

loadMyAuctions();
