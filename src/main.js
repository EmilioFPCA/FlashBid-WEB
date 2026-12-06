import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import 'animate.css';
import './styles/custom.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

import { renderHeader, initHeader } from './components/layout/header.js';
import { renderFooter } from './components/layout/footer.js';
import { renderAuctionCard, getRemainingSeconds } from './components/auctionCard.js';
import { auctionService } from './services/auctionService.js';
import { wsService } from './services/wsService.js';
import { auth } from './state/auth.js';
import { formatCountdown, formatCurrency } from './utils/formatters.js';
import {
  FlashSwal,
  showAuthRequiredAlert,
  showErrorAlert,
  showSuccessToast,
} from './utils/alerts.js';

const PAGE_SIZE = 9;

const state = {
  auctions: [],
  categories: [],
  categoryQuery: '',
  filters: {
    status: '',
    primaryCategoryId: '',
    secondaryCategoryIds: new Set(),
    search: '',
    minPrice: '',
    maxPrice: '',
    endingSoon: false,
    hideEnded: false,
    sort: 'endsAt_asc',
  },
  page: 0,
  countdownTimerId: null,
  wsClient: null,
};

// ─── LAYOUT & AUTH SYNC ──────────────────────────────────────────────────────

function syncAdminDebugButton() {
  const btn = document.getElementById('btn-debug-create-auction');
  if (!btn) return;
  btn.classList.toggle('d-none', !auth.isAdmin);
}

function mountHeader() {
  document.getElementById('app-header').innerHTML = renderHeader({ activePage: 'catalog' });
  initHeader({
    activePage: 'catalog',
    onAuthChange: () => {
      syncAdminDebugButton();
      renderCatalog();
    },
  });
  syncAdminDebugButton();
}

mountHeader();
document.getElementById('app-footer').innerHTML = renderFooter();

// ─── CARGA DESDE API (sin mocks) ─────────────────────────────────────────────

async function loadCatalogData() {
  showLoadingState();
  try {
    const [categories, auctions] = await Promise.all([
      auctionService.getCategories(),
      auctionService.getAuctions({
        status: state.filters.status,
        search: state.filters.search,
      }),
    ]);

    state.categories = categories;
    state.auctions = auctions;
    state.page = 0;

    renderCategoryControls();
    renderCatalog();
    startCountdowns();
    connectCatalogWebSocket();
  } catch (err) {
    renderErrorState(err.message);
    showErrorAlert('Error al cargar el catálogo', err.message);
  }
}

async function reloadAuctionsOnly() {
  showLoadingState();
  try {
    state.auctions = await auctionService.getAuctions({
      status: state.filters.status,
      search: state.filters.search,
    });
    state.page = 0;
    renderCatalog();
  } catch (err) {
    renderErrorState(err.message);
    showErrorAlert('Error al cargar las subastas', err.message);
  }
}

// ─── ESTADOS DE CARGA / ERROR / VACÍO ────────────────────────────────────────

function showLoadingState() {
  const statusBox = document.getElementById('catalog-status-box');
  statusBox.className = 'card border shadow-sm rounded-3 p-5 text-center text-secondary mb-3';
  statusBox.innerHTML = `
    <div class="spinner-border text-primary-brand mx-auto mb-2" role="status">
      <span class="visually-hidden">Cargando...</span>
    </div>
    <div class="small">Cargando subastas desde la API...</div>`;
  document.getElementById('auctions-grid').innerHTML = '';
}

function renderErrorState(message) {
  const statusBox = document.getElementById('catalog-status-box');
  statusBox.className = 'card border border-danger border-opacity-25 shadow-sm rounded-3 p-5 text-center mb-3';
  statusBox.innerHTML = `
    <div class="text-danger fs-2 mb-2"><i class="bi bi-wifi-off"></i></div>
    <h2 class="h6 fw-bold mb-1">No se pudo cargar el catálogo</h2>
    <p class="small text-secondary mb-3">${message}</p>
    <div>
      <button type="button" class="btn btn-primary btn-sm" id="btn-retry-catalog">
        <i class="bi bi-arrow-clockwise me-1"></i>Reintentar
      </button>
    </div>`;

  document.getElementById('btn-retry-catalog')?.addEventListener('click', loadCatalogData);
  document.getElementById('auctions-grid').innerHTML = '';
  document.getElementById('catalog-pagination').innerHTML = '';
  document.getElementById('results-summary').textContent = 'Sin conexión con la API';
}

// ─── CATEGORÍAS (Pills TikTok Shop + Select Sidebar) ─────────────────────────

function renderCategoryControls() {
  const primaryId = String(state.filters.primaryCategoryId || '');
  const secondarySet = state.filters.secondaryCategoryIds;
  const hasAnyCategory = primaryId !== '' || secondarySet.size > 0;
  const pillsBox = document.getElementById('category-pills');
  const endingBtnClass = state.filters.endingSoon ? 'btn-danger' : 'btn-outline-danger';
  const query = state.categoryQuery.trim().toLowerCase();

  const visibleCategories = query
    ? state.categories.filter((c) => c.name.toLowerCase().startsWith(query))
    : state.categories;

  const catPills = visibleCategories
    .map((c) => {
      const idStr = String(c.id);
      const isPrimary = idStr === primaryId;
      const isSecondary = secondarySet.has(idStr);

      let btnClass = 'btn-outline-secondary bg-white';
      let prefix = '';
      if (isPrimary) {
        btnClass = 'btn-primary';
        prefix = '<i class="bi bi-star-fill me-1 text-warning"></i>';
      } else if (isSecondary) {
        btnClass = 'btn-warning text-dark';
      }

      return `
        <button type="button" class="btn ${btnClass} btn-sm catalog-pill-btn" data-category-pill="${c.id}">
          ${prefix}${c.name}
        </button>`;
    })
    .join('');

  pillsBox.innerHTML = `
    <button type="button" class="btn ${!hasAnyCategory ? 'btn-primary' : 'btn-outline-secondary bg-white'} btn-sm catalog-pill-btn" data-category-pill="">
      <i class="bi bi-grid-fill me-1"></i>Todas
    </button>
    <button type="button" class="btn ${endingBtnClass} btn-sm catalog-pill-btn" id="pill-ending-soon">
      <i class="bi bi-lightning-charge-fill me-1"></i>Cierres &lt; 2 min
    </button>
    ${catPills}`;
}

// ─── FILTRADO, ORDENACIÓN Y PAGINACIÓN ───────────────────────────────────────

function getFilteredAndSortedAuctions() {
  const minP = state.filters.minPrice !== '' ? Number(state.filters.minPrice) : null;
  const maxP = state.filters.maxPrice !== '' ? Number(state.filters.maxPrice) : null;

  const selectedIds = new Set(state.filters.secondaryCategoryIds);
  if (state.filters.primaryCategoryId) {
    selectedIds.add(String(state.filters.primaryCategoryId));
  }

  const selectedNames = new Set(
    state.categories
      .filter((c) => selectedIds.has(String(c.id)))
      .map((c) => c.name.toLowerCase())
  );

  const filtered = state.auctions.filter((a) => {
    if (selectedNames.size > 0) {
      const auctionCatNames = new Set([
        (a.categoryName || '').toLowerCase(),
        ...(Array.isArray(a.secondaryCategoryNames)
          ? a.secondaryCategoryNames.map((n) => n.toLowerCase())
          : []),
      ]);
      for (const reqName of selectedNames) {
        if (!auctionCatNames.has(reqName)) return false;
      }
    }
    const price = Number(a.currentPrice ?? a.startingPrice ?? 0);
    if (minP !== null && price < minP) return false;
    if (maxP !== null && price > maxP) return false;
    if (state.filters.hideEnded) {
      if (a.status === 'ENDED' || getRemainingSeconds(a) <= 0) return false;
    }
    if (state.filters.endingSoon) {
      const rem = getRemainingSeconds(a);
      if (a.status !== 'ACTIVE' || rem <= 0 || rem > 120) return false;
    }
    return true;
  });

  const isEnded = (a) => a.status === 'ENDED' || getRemainingSeconds(a) <= 0;
  const createdTs = (a) => (a.createdAt ? new Date(a.createdAt).getTime() : 0);
  const endsTs = (a) => (a.endsAt ? new Date(a.endsAt).getTime() : 0);

  const searchTerm = state.filters.search.trim().toLowerCase();
  const relevanceScore = (a) => {
    if (!searchTerm) return 0;
    let score = isEnded(a) ? 0 : 100;
    const title = (a.title || '').toLowerCase();
    const subtitle = (a.subtitle || '').toLowerCase();
    const cat = (a.categoryName || '').toLowerCase();
    if (title.startsWith(searchTerm)) score += 60;
    else if (title.includes(searchTerm)) score += 35;
    if (subtitle.includes(searchTerm) || cat.includes(searchTerm)) score += 15;
    return score;
  };

  const sorted = [...filtered];
  switch (state.filters.sort) {
    case 'newest':
      // Mezcla activas y finalizadas por orden cronológico (más nuevas primero)
      sorted.sort((a, b) => createdTs(b) - createdTs(a));
      break;
    case 'price_asc':
      sorted.sort((a, b) => Number(a.currentPrice ?? 0) - Number(b.currentPrice ?? 0));
      break;
    case 'price_desc':
      sorted.sort((a, b) => Number(b.currentPrice ?? 0) - Number(a.currentPrice ?? 0));
      break;
    case 'bids_desc':
      sorted.sort((a, b) => (b.bidCount ?? 0) - (a.bidCount ?? 0));
      break;
    case 'endsAt_asc':
    default:
      sorted.sort((a, b) => {
        if (searchTerm) {
          const diffRel = relevanceScore(b) - relevanceScore(a);
          if (diffRel !== 0) return diffRel;
        }
        const aEnded = isEnded(a);
        const bEnded = isEnded(b);
        // Activas que están acabando primero; finalizadas después (más recientes primero)
        if (aEnded !== bEnded) return aEnded ? 1 : -1;
        if (aEnded && bEnded) return endsTs(b) - endsTs(a);
        return getRemainingSeconds(a) - getRemainingSeconds(b);
      });
      break;
  }

  return sorted;
}

function renderCatalog() {
  const items = getFilteredAndSortedAuctions();
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if (state.page >= totalPages) state.page = totalPages - 1;

  const start = state.page * PAGE_SIZE;
  const pageItems = items.slice(start, start + PAGE_SIZE);

  const statusBox = document.getElementById('catalog-status-box');
  const grid = document.getElementById('auctions-grid');
  const summary = document.getElementById('results-summary');

  summary.textContent =
    total === 0
      ? '0 subastas encontradas'
      : `Mostrando ${start + 1}–${start + pageItems.length} de ${total} subastas`;

  if (pageItems.length === 0) {
    statusBox.className = 'card border shadow-sm rounded-3 p-5 text-center mb-3';
    statusBox.innerHTML = `
      <div class="text-secondary fs-2 mb-2"><i class="bi bi-search"></i></div>
      <h2 class="h6 fw-bold mb-1">No hay subastas que coincidan</h2>
      <p class="small text-secondary mb-0">Prueba a cambiar los filtros o la búsqueda.</p>`;
    grid.innerHTML = '';
  } else {
    statusBox.className = 'd-none';
    grid.innerHTML = pageItems.map(renderAuctionCard).join('');
  }

  renderPagination(totalPages);
}

function renderPagination(totalPages) {
  const ul = document.getElementById('catalog-pagination');
  if (totalPages <= 1) {
    ul.innerHTML = '';
    return;
  }

  const prevDisabled = state.page === 0 ? 'disabled' : '';
  const nextDisabled = state.page >= totalPages - 1 ? 'disabled' : '';

  let html = `
    <li class="page-item ${prevDisabled}">
      <button type="button" class="page-link" data-page="${state.page - 1}">Anterior</button>
    </li>`;

  for (let i = 0; i < totalPages; i++) {
    html += `
      <li class="page-item ${i === state.page ? 'active' : ''}">
        <button type="button" class="page-link" data-page="${i}">${i + 1}</button>
      </li>`;
  }

  html += `
    <li class="page-item ${nextDisabled}">
      <button type="button" class="page-link" data-page="${state.page + 1}">Siguiente</button>
    </li>`;

  ul.innerHTML = html;
}

// ─── CRONÓMETROS EN VIVO ─────────────────────────────────────────────────────

function startCountdowns() {
  if (state.countdownTimerId) clearInterval(state.countdownTimerId);

  state.countdownTimerId = setInterval(() => {
    document.querySelectorAll('article[data-auction-id]').forEach((card) => {
      const endsAt = card.dataset.endsAt;
      if (!endsAt) return;

      const rem = Math.max(0, Math.floor((new Date(endsAt).getTime() - Date.now()) / 1000));
      const total = Number(card.dataset.totalSeconds || 900);
      const timerBadge = card.querySelector('[data-timer]');
      const bar = card.querySelector('.progress-bar');

      if (timerBadge) {
        timerBadge.innerHTML = `<i class="bi bi-stopwatch me-1"></i>${rem <= 0 ? 'FINALIZADA' : formatCountdown(rem)}`;
        timerBadge.classList.toggle('bg-danger', rem > 0 && rem <= 30);
        timerBadge.classList.toggle('bg-dark', rem > 30);
        timerBadge.classList.toggle('bg-secondary', rem <= 0);
      }

      if (bar) {
        const pct = rem <= 0 ? 0 : Math.min(100, Math.max(4, Math.round((rem / total) * 100)));
        bar.style.width = `${pct}%`;
        bar.classList.toggle('bg-danger', rem > 0 && rem <= 30);
        bar.classList.toggle('bg-primary', rem > 30);
      }
    });
  }, 1000);
}

// ─── EVENTOS ─────────────────────────────────────────────────────────────────

document.getElementById('catalog-search-form').addEventListener('submit', (e) => {
  e.preventDefault();
  state.filters.search = document.getElementById('catalog-search-input').value;
  reloadAuctionsOnly();
});

let catSearchTimer = null;
document.getElementById('category-search-input')?.addEventListener('input', (e) => {
  const value = e.target.value;
  clearTimeout(catSearchTimer);
  catSearchTimer = setTimeout(() => {
    state.categoryQuery = value;
    renderCategoryControls();
  }, 300);
});

document.getElementById('category-pills').addEventListener('click', (e) => {
  const pill = e.target.closest('[data-category-pill]');
  if (pill) {
    const clickedId = String(pill.dataset.categoryPill);

    if (clickedId === '') {
      // "Todas": limpia principal y secundarias
      state.filters.primaryCategoryId = '';
      state.filters.secondaryCategoryIds.clear();
    } else if (state.filters.primaryCategoryId === clickedId) {
      // Desmarcar la principal: las secundarias se quedan como secundarias y no hay primaria
      state.filters.primaryCategoryId = '';
    } else if (state.filters.secondaryCategoryIds.has(clickedId)) {
      // Desmarcar una secundaria
      state.filters.secondaryCategoryIds.delete(clickedId);
    } else if (state.filters.primaryCategoryId === '') {
      // No hay principal -> esta pasa a ser la principal
      state.filters.primaryCategoryId = clickedId;
    } else {
      // Ya hay principal -> esta pasa a ser secundaria
      state.filters.secondaryCategoryIds.add(clickedId);
    }

    state.page = 0;
    renderCategoryControls();
    renderCatalog();
    return;
  }

  if (e.target.closest('#pill-ending-soon')) {
    state.filters.endingSoon = !state.filters.endingSoon;
    document.getElementById('filter-ending-soon').checked = state.filters.endingSoon;
    state.page = 0;
    renderCategoryControls();
    renderCatalog();
  }
});

document.getElementById('btn-toggle-sidebar')?.addEventListener('click', (e) => {
  const btn = e.currentTarget;
  const sidebar = document.getElementById('catalog-sidebar');
  const main = document.getElementById('catalog-main');
  const grid = document.getElementById('auctions-grid');

  const isHidden = sidebar.classList.toggle('d-none');
  btn.setAttribute('aria-expanded', String(!isHidden));

  if (isHidden) {
    main.classList.remove('col-lg-9');
    main.classList.add('col-12');
    grid.classList.remove('row-cols-xl-3');
    grid.classList.add('row-cols-xl-4');
    btn.classList.replace('btn-outline-primary', 'btn-primary');
  } else {
    main.classList.remove('col-12');
    main.classList.add('col-lg-9');
    grid.classList.remove('row-cols-xl-4');
    grid.classList.add('row-cols-xl-3');
    btn.classList.replace('btn-primary', 'btn-outline-primary');
  }
});

document.getElementById('btn-toggle-categories')?.addEventListener('click', (e) => {
  const btn = e.currentTarget;
  const pillsBox = document.getElementById('category-pills');
  const expanded = pillsBox.classList.toggle('is-expanded');
  btn.setAttribute('aria-expanded', String(expanded));
  btn.innerHTML = `<i class="bi ${expanded ? 'bi-chevron-up' : 'bi-chevron-down'}"></i>`;
});

document.getElementById('btn-apply-filters').addEventListener('click', () => {
  const nextStatus = document.getElementById('filter-status').value;
  const statusChanged = nextStatus !== state.filters.status;

  state.filters.status = nextStatus;
  state.filters.minPrice = document.getElementById('filter-min-price').value;
  state.filters.maxPrice = document.getElementById('filter-max-price').value;
  state.filters.endingSoon = document.getElementById('filter-ending-soon').checked;
  state.page = 0;

  renderCategoryControls();
  if (statusChanged) {
    reloadAuctionsOnly();
  } else {
    renderCatalog();
  }
});

document.getElementById('btn-clear-filters').addEventListener('click', () => {
  state.filters = {
    status: '',
    primaryCategoryId: '',
    secondaryCategoryIds: new Set(),
    search: '',
    minPrice: '',
    maxPrice: '',
    endingSoon: false,
    hideEnded: false,
    sort: 'endsAt_asc',
  };
  document.getElementById('catalog-search-input').value = '';
  document.getElementById('filter-status').value = '';
  document.getElementById('filter-min-price').value = '';
  document.getElementById('filter-max-price').value = '';
  document.getElementById('filter-ending-soon').checked = false;
  document.getElementById('filter-hide-ended').checked = false;
  document.getElementById('sort-select').value = 'endsAt_asc';
  renderCategoryControls();
  reloadAuctionsOnly();
});

document.getElementById('sort-select').addEventListener('change', (e) => {
  state.filters.sort = e.target.value;
  state.page = 0;
  renderCatalog();
});

document.getElementById('filter-hide-ended')?.addEventListener('change', (e) => {
  state.filters.hideEnded = e.target.checked;
  state.page = 0;
  renderCatalog();
});

document.getElementById('catalog-pagination').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-page]');
  if (!btn) return;
  state.page = Number(btn.dataset.page);
  renderCatalog();
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

document.getElementById('auctions-grid').addEventListener('click', async (e) => {
  const bidBtn = e.target.closest('[data-quick-bid]');
  if (bidBtn) {
    if (!auth.isLoggedIn) {
      showAuthRequiredAlert();
      return;
    }

    const auctionId = Number(bidBtn.dataset.auctionId);
    const amount = Number(bidBtn.dataset.bidAmount);
    const auction = state.auctions.find((a) => Number(a.id) === auctionId);
    const isLeading =
      auction &&
      ((auction.winnerId != null && Number(auction.winnerId) === Number(auth.user?.id)) ||
        (auction.winnerUsername && auction.winnerUsername === auth.user?.username));

    if (isLeading) {
      const res = await FlashSwal.fire({
        icon: 'warning',
        title: 'Ya vas ganando esta subasta',
        text: `¿Seguro que quieres subir tu propia puja a ${formatCurrency(amount)}?`,
        showCancelButton: true,
        confirmButtonText: 'Sí, pujar',
        cancelButtonText: 'Cancelar',
      });
      if (!res.isConfirmed) return;
    }

    bidBtn.disabled = true;

    try {
      await auctionService.placeBid(auctionId, {
        bidderId: auth.user.id,
        amount,
      });
      showSuccessToast(`Puja de ${formatCurrency(amount)} registrada`);
      await reloadAuctionsOnly();
    } catch (err) {
      showErrorAlert('No se pudo realizar la puja', err.message);
    } finally {
      bidBtn.disabled = false;
    }
    return;
  }

  const watchBtn = e.target.closest('[data-watchlist-btn]');
  if (watchBtn) {
    if (!auth.isLoggedIn) {
      showAuthRequiredAlert();
      return;
    }

    const auctionId = Number(watchBtn.dataset.auctionId);
    try {
      await auctionService.addToWatchlist(auth.user.id, auctionId);
      watchBtn.classList.remove('btn-outline-secondary');
      watchBtn.classList.add('btn-danger');
      watchBtn.innerHTML = '<i class="bi bi-heart-fill"></i>';
      showSuccessToast('Añadida a tu Watchlist');
    } catch (err) {
      showErrorAlert('Error en Watchlist', err.message);
    }
  }
});

function connectCatalogWebSocket() {
  if (state.wsClient) return;

  state.wsClient = wsService.subscribeToCatalog((event) => {
    const idx = state.auctions.findIndex((a) => Number(a.id) === Number(event.auctionId));
    if (idx === -1) {
      if (event.eventType === 'AUCTION_PUBLISHED') {
        reloadAuctionsOnly();
      }
      return;
    }

    state.auctions[idx] = {
      ...state.auctions[idx],
      currentPrice: event.currentPrice,
      minNextBid: event.minNextBid,
      bidCount: event.bidCount,
      winnerUsername: event.winnerUsername,
      endsAt: event.endsAt,
      status: event.status,
    };

    renderCatalog();
  });

  window.addEventListener('beforeunload', () => {
    state.wsClient?.deactivate();
  });
}

document.getElementById('btn-debug-create-auction')?.addEventListener('click', async (e) => {
  if (!auth.isAdmin) return;
  const btn = e.currentTarget;
  btn.disabled = true;

  const samples = [
    {
      title: 'Nintendo 64 Edición Pikachu (Debug 2m)',
      subtitle: 'Consola original + mando amarillo • Probada',
      description: 'Subasta flash de 2 minutos generada para probar pujas en vivo, anti-sniping (+10s) y WebSockets.',
      imageUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80',
      startingPrice: 45,
    },
    {
      title: 'Auriculares Sony WH-1000XM5 (Debug 2m)',
      subtitle: 'Cancelación de ruido • Caja precintada',
      description: 'Subasta flash de prueba de 2 minutos para validar pujas en tiempo real.',
      imageUrl: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=800&q=80',
      startingPrice: 120,
    },
    {
      title: 'Nike Dunk Low Panda DS (Debug 2m)',
      subtitle: 'Talla EU 42 • Deadstock original',
      description: 'Subasta flash de prueba de 2 minutos para validar WebSockets y anti-sniping.',
      imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
      startingPrice: 90,
    },
  ];

  const pick = samples[Math.floor(Math.random() * samples.length)];
  const primaryCatId = state.categories[0]?.id ?? 1;
  const secondaryCatIds = state.categories.length > 1 ? [state.categories[1].id] : [];

  try {
    const created = await auctionService.createAuction({
      title: pick.title,
      subtitle: pick.subtitle,
      description: pick.description,
      imageUrl: pick.imageUrl,
      startingPrice: pick.startingPrice,
      durationSeconds: 120,
      startsAt: null,
      sellerId: auth.user.id,
      categoryId: primaryCatId,
      secondaryCategoryIds: secondaryCatIds,
    });

    await auctionService.publishAuction(created.id);
    showSuccessToast(`Subasta #${created.id} publicada (2 min en vivo)`);
    await reloadAuctionsOnly();
  } catch (err) {
    showErrorAlert('No se pudo crear la subasta debug', err.message);
  } finally {
    btn.disabled = false;
  }
});

// Arrancar catálogo al cargar la página
loadCatalogData();
