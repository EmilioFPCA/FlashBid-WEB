import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import 'animate.css';
import '../../styles/custom.css';
import './auction.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

import { renderHeader, initHeader } from '../../components/layout/header.js';
import { renderFooter } from '../../components/layout/footer.js';
import { auctionService } from '../../services/auctionService.js';
import { wsService } from '../../services/wsService.js';
import { getRemainingSeconds } from '../../components/auctionCard.js';
import { auth } from '../../state/auth.js';
import { calculateMinIncrement, formatCountdown, formatCurrency } from '../../utils/formatters.js';
import {
  FlashSwal,
  showAuthRequiredAlert,
  showErrorAlert,
  showInfoToast,
  showSuccessToast,
} from '../../utils/alerts.js';

const DEFAULT_IMG =
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80';

const state = {
  auction: null,
  bids: [],
  timerId: null,
  wsClient: null,
};

function getAuctionIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('id');
}

function mountHeader() {
  document.getElementById('app-header').innerHTML = renderHeader({ activePage: 'catalog' });
  initHeader({
    activePage: 'catalog',
    onAuthChange: () => {
      if (state.auction) {
        renderBidControls();
      }
    },
  });
}

mountHeader();
document.getElementById('app-footer').innerHTML = renderFooter();

// ─── CARGA DE DATOS DESDE API ────────────────────────────────────────────────

async function loadAuctionDetail() {
  const id = getAuctionIdFromUrl();
  if (!id) {
    renderError('Falta el identificador de la subasta en la URL (?id=...).');
    return;
  }

  try {
    const [auction, bids] = await Promise.all([
      auctionService.getAuctionById(id),
      auctionService.getBidsByAuction(id),
    ]);

    state.auction = auction;
    state.bids = bids;

    document.getElementById('auction-status-box').classList.add('d-none');
    document.getElementById('auction-detail-content').classList.remove('d-none');

    renderAuctionDetail();
    renderBidsHistory();
    renderSpecsTable();
    startCountdown();
    connectAuctionWebSocket(auction.id);
  } catch (err) {
    renderError(err.message);
    showErrorAlert('No se pudo cargar la subasta', err.message);
  }
}

function renderError(message) {
  const box = document.getElementById('auction-status-box');
  box.className = 'card border border-danger border-opacity-25 shadow-sm rounded-3 p-5 text-center';
  box.innerHTML = `
    <div class="text-danger fs-2 mb-2"><i class="bi bi-exclamation-triangle"></i></div>
    <h1 class="h5 fw-bold mb-1">Subasta no disponible</h1>
    <p class="small text-secondary mb-3">${message}</p>
    <div class="d-flex justify-content-center gap-2">
      <a href="/index.html" class="btn btn-outline-primary btn-sm">Volver al catálogo</a>
      <button type="button" class="btn btn-primary btn-sm" id="btn-retry-detail">Reintentar</button>
    </div>`;

  document.getElementById('btn-retry-detail')?.addEventListener('click', loadAuctionDetail);
}

// ─── RENDER PRINCIPAL ────────────────────────────────────────────────────────

function renderAuctionDetail() {
  const a = state.auction;
  const currentPrice = Number(a.currentPrice ?? a.startingPrice ?? 0);
  const startingPrice = Number(a.startingPrice ?? 0);
  const minInc = calculateMinIncrement(startingPrice);
  const minNextBid = Number(a.minNextBid ?? (currentPrice + minInc));
  const sellerName = a.sellerUsername || 'vendedor';

  document.title = `FlashBid — ${a.title}`;
  document.getElementById('breadcrumb-category').textContent = a.categoryName || 'Subasta';
  document.getElementById('breadcrumb-title').textContent = a.title;

  document.getElementById('detail-image').src = a.imageUrl || DEFAULT_IMG;
  document.getElementById('detail-image').alt = a.title;
  document.getElementById('detail-lot-badge').textContent = `LOT #${String(a.id).padStart(3, '0')}`;

  const secBadges = Array.isArray(a.secondaryCategoryNames)
    ? a.secondaryCategoryNames
        .map((name) => `<span class="badge bg-light text-secondary border fw-normal">${name}</span>`)
        .join('')
    : '';
  document.getElementById('detail-categories').innerHTML = `
    <span class="badge bg-primary bg-opacity-10 text-primary-brand fw-semibold text-uppercase">
      ${a.categoryName || 'General'}
    </span>
    ${secBadges}`;

  document.getElementById('detail-title').textContent = a.title;
  document.getElementById('detail-subtitle').textContent = a.subtitle || '';

  document.getElementById('detail-seller-avatar').textContent = sellerName.charAt(0).toUpperCase();
  document.getElementById('detail-seller-name').textContent = `@${sellerName}`;
  document.getElementById('detail-bid-count-badge').textContent = `${a.bidCount ?? 0} pujas`;

  document.getElementById('detail-starting-price').textContent = `Salida: ${formatCurrency(startingPrice)}`;
  document.getElementById('detail-current-price').textContent = formatCurrency(currentPrice);
  document.getElementById('detail-winner').innerHTML = a.winnerUsername
    ? `<i class="bi bi-trophy-fill me-1"></i>@${a.winnerUsername}`
    : '<i class="bi bi-trophy me-1"></i>Sin pujas todavía';
  document.getElementById('detail-min-next-bid').textContent = formatCurrency(minNextBid);
  document.getElementById('detail-description').textContent =
    a.description || 'El vendedor no ha añadido una descripción adicional.';

  updateCountdownUI();
  renderBidControls();
}

function renderBidControls() {
  const a = state.auction;
  const box = document.getElementById('detail-bid-controls');
  const rem = getRemainingSeconds(a);
  const isEnded = a.status === 'ENDED' || rem <= 0;
  const isOwner = auth.isLoggedIn && Number(a.sellerId) === Number(auth.user?.id);

  if (isEnded) {
    box.innerHTML = `
      <div class="alert alert-secondary mb-0 small">
        <i class="bi bi-flag-fill me-1"></i>Esta subasta ha finalizado.
        ${a.winnerUsername ? `Ganador: <strong>@${a.winnerUsername}</strong>` : 'Cerrada sin pujas.'}
      </div>`;
    return;
  }

  if (a.status !== 'ACTIVE') {
    box.innerHTML = `
      <div class="alert alert-info mb-0 small">
        <i class="bi bi-clock-history me-1"></i>Esta subasta está en estado <strong>${a.status}</strong> y aún no admite pujas.
      </div>`;
    return;
  }

  if (!auth.isLoggedIn) {
    box.innerHTML = `
      <div class="d-grid gap-2">
        <a href="/src/pages/auth/index.html" class="btn btn-primary btn-ebay-bid fw-semibold">
          <i class="bi bi-box-arrow-in-right me-1"></i>Inicia sesión para pujar
        </a>
      </div>`;
    return;
  }

  if (isOwner) {
    box.innerHTML = `
      <div class="alert alert-warning mb-0 small">
        <i class="bi bi-shield-exclamation me-1"></i>Eres el vendedor de esta subasta: no puedes pujar en tus propios artículos.
      </div>`;
    return;
  }

  const currentPrice = Number(a.currentPrice ?? a.startingPrice ?? 0);
  const minInc = calculateMinIncrement(Number(a.startingPrice ?? 0));
  const minNextBid = Number(a.minNextBid ?? (currentPrice + minInc));
  const isLeading = a.winnerUsername && a.winnerUsername === auth.user?.username;

  box.innerHTML = `
    ${isLeading ? `
      <div class="alert alert-success py-2 px-3 small mb-2">
        <i class="bi bi-trophy-fill me-1"></i><strong>¡Vas ganando!</strong> Tu puja es la más alta ahora mismo.
      </div>` : ''}

    <div class="small text-secondary mb-1">Sumar rápidamente a tu puja:</div>
    <div class="row g-2 mb-2">
      <div class="col-4">
        <button type="button" class="btn btn-outline-primary btn-sm w-100 font-mono-tabular fw-semibold"
          data-detail-add-inc="${minInc.toFixed(2)}">
          +${formatCurrency(minInc)}
        </button>
      </div>
      <div class="col-4">
        <button type="button" class="btn btn-outline-primary btn-sm w-100 font-mono-tabular fw-semibold"
          data-detail-add-inc="${(minInc * 2).toFixed(2)}">
          +${formatCurrency(minInc * 2)}
        </button>
      </div>
      <div class="col-4">
        <button type="button" class="btn btn-flash btn-sm w-100 font-mono-tabular"
          data-detail-add-inc="${(minInc * 5).toFixed(2)}">
          +${formatCurrency(minInc * 5)}
        </button>
      </div>
    </div>

    <form id="detail-bid-form" class="d-grid gap-2" novalidate>
      <div class="input-group">
        <input
          type="number"
          id="detail-custom-bid-input"
          class="form-control font-mono-tabular fw-bold"
          step="0.01"
          value="${minNextBid.toFixed(2)}"
        />
        <span class="input-group-text">€</span>
      </div>

      <!-- Desglose en vivo: precio actual + incremento = total -->
      <div id="detail-bid-breakdown" class="bg-light border rounded-2 px-3 py-2 small d-flex flex-wrap justify-content-between align-items-center gap-1"></div>

      <button type="submit" class="btn btn-primary btn-ebay-bid fw-bold">
        <i class="bi bi-hammer me-1"></i>Pujar ahora
      </button>
    </form>`;

  updateBidBreakdown();
}

function updateBidBreakdown() {
  const a = state.auction;
  const input = document.getElementById('detail-custom-bid-input');
  const box = document.getElementById('detail-bid-breakdown');
  if (!a || !input || !box) return;

  const currentPrice = Number(a.currentPrice ?? a.startingPrice ?? 0);
  const minInc = calculateMinIncrement(Number(a.startingPrice ?? 0));
  const minNextBid = Number(a.minNextBid ?? (currentPrice + minInc));
  const entered = Number(input.value);

  if (Number.isNaN(entered) || entered <= 0) {
    box.innerHTML = `<span class="text-danger"><i class="bi bi-exclamation-circle me-1"></i>Introduce un importe válido (mín. ${formatCurrency(minNextBid)})</span>`;
    return;
  }

  const diff = entered - currentPrice;
  const isValid = entered >= minNextBid;

  if (!isValid) {
    box.innerHTML = `
      <span class="text-danger">
        <i class="bi bi-exclamation-circle me-1"></i>Mínimo permitido: <strong class="font-mono-tabular">${formatCurrency(minNextBid)}</strong>
      </span>`;
    return;
  }

  box.innerHTML = `
    <span class="text-secondary">Actual: <strong class="font-mono-tabular text-dark">${formatCurrency(currentPrice)}</strong></span>
    <span class="text-success fw-semibold font-mono-tabular">+${formatCurrency(Math.max(0, diff))}</span>
    <span class="text-primary-brand fw-bold font-mono-tabular">= ${formatCurrency(entered)}</span>`;
}

// ─── HISTORIAL Y ESPECIFICACIONES ────────────────────────────────────────────

function renderBidsHistory() {
  const container = document.getElementById('detail-bids-history');
  if (!state.bids.length) {
    container.innerHTML = '<p class="small text-secondary mb-0">Todavía no hay pujas en esta subasta. ¡Sé el primero!</p>';
    return;
  }

  const rows = state.bids
    .map((b, idx) => {
      const dateStr = b.createdAt ? new Date(b.createdAt).toLocaleString('es-ES') : '—';
      const leaderTag = idx === 0 ? '<span class="badge bg-success bg-opacity-10 text-success ms-2">Líder</span>' : '';
      return `
        <tr>
          <td class="fw-semibold">@${b.bidderUsername}${leaderTag}</td>
          <td class="font-mono-tabular fw-bold text-primary-brand">${formatCurrency(Number(b.amount))}</td>
          <td class="small text-secondary">${dateStr}</td>
        </tr>`;
    })
    .join('');

  container.innerHTML = `
    <div class="table-responsive">
      <table class="table table-hover align-middle mb-0">
        <thead class="table-light">
          <tr class="small text-secondary">
            <th>Postor</th>
            <th>Importe</th>
            <th>Fecha y hora</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

function renderSpecsTable() {
  const a = state.auction;
  const minInc = calculateMinIncrement(Number(a.startingPrice ?? 0));
  const startsStr = a.startsAt ? new Date(a.startsAt).toLocaleString('es-ES') : '—';
  const endsStr = a.endsAt ? new Date(a.endsAt).toLocaleString('es-ES') : '—';

  document.getElementById('detail-specs-table').innerHTML = `
    <div class="table-responsive">
      <table class="table table-sm mb-0">
        <tbody>
          <tr><th class="text-secondary small" style="width: 220px;">Estado</th><td>${a.status}</td></tr>
          <tr><th class="text-secondary small">Precio de salida</th><td class="font-mono-tabular">${formatCurrency(Number(a.startingPrice))}</td></tr>
          <tr><th class="text-secondary small">Incremento mínimo (1 %)</th><td class="font-mono-tabular">${formatCurrency(minInc)}</td></tr>
          <tr><th class="text-secondary small">Duración base</th><td>${Math.round((a.durationSeconds || 900) / 60)} minutos</td></tr>
          <tr><th class="text-secondary small">Inicio</th><td class="small">${startsStr}</td></tr>
          <tr><th class="text-secondary small">Cierre previsto</th><td class="small">${endsStr}</td></tr>
        </tbody>
      </table>
    </div>`;
}

// ─── CRONÓMETRO EN VIVO ──────────────────────────────────────────────────────

function updateCountdownUI() {
  const a = state.auction;
  if (!a) return;

  const rem = getRemainingSeconds(a);
  const total = a.durationSeconds || 900;
  const isEnded = a.status === 'ENDED' || rem <= 0;
  const isCritical = !isEnded && rem <= 30;

  const banner = document.getElementById('detail-live-banner');
  const countdownEl = document.getElementById('detail-countdown');
  const labelEl = document.getElementById('detail-banner-label');
  const barEl = document.getElementById('detail-progress-bar');
  const statusPill = document.getElementById('detail-status-pill');

  banner.classList.toggle('is-critical', isCritical);
  banner.classList.toggle('is-ended', isEnded);

  if (isEnded) {
    countdownEl.textContent = '00:00';
    labelEl.textContent = 'SUBASTA FINALIZADA';
    barEl.style.width = '0%';
    statusPill.className = 'badge bg-secondary font-mono-tabular px-3 py-2 shadow-sm';
    statusPill.textContent = 'FINALIZADA';
  } else {
    countdownEl.textContent = formatCountdown(rem);
    labelEl.textContent = isCritical ? '¡ÚLTIMOS SEGUNDOS!' : 'SUBASTA EN DIRECTO';
    const pct = Math.min(100, Math.max(4, Math.round((rem / total) * 100)));
    barEl.style.width = `${pct}%`;

    if (isCritical) {
      statusPill.className = 'badge bg-danger animate__animated animate__pulse animate__infinite font-mono-tabular px-3 py-2 shadow-sm';
      statusPill.textContent = `¡QUEDAN ${formatCountdown(rem)}!`;
    } else {
      statusPill.className = 'badge bg-danger font-mono-tabular px-3 py-2 shadow-sm';
      statusPill.textContent = 'EN VIVO';
    }
  }
}

function startCountdown() {
  if (state.timerId) clearInterval(state.timerId);
  state.timerId = setInterval(() => {
    updateCountdownUI();
  }, 1000);
}

// ─── ACCIONES DE PUJA Y WATCHLIST ────────────────────────────────────────────

async function submitBid(amount) {
  if (!auth.isLoggedIn) {
    showAuthRequiredAlert();
    return;
  }

  const a = state.auction;
  const isLeading = a.winnerUsername && a.winnerUsername === auth.user?.username;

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

  try {
    await auctionService.placeBid(a.id, {
      bidderId: auth.user.id,
      amount,
    });
    showSuccessToast(`Puja de ${formatCurrency(amount)} registrada`);
    await function connectAuctionWebSocket(auctionId) {
  if (state.wsClient) return;

  state.wsClient = wsService.subscribeToAuction(auctionId, (event) => {
    if (!state.auction) return;

    state.auction = {
      ...state.auction,
      currentPrice: event.currentPrice,
      minNextBid: event.minNextBid,
      bidCount: event.bidCount,
      winnerUsername: event.winnerUsername,
      endsAt: event.endsAt,
      status: event.status,
    };

    if (event.latestBid) {
      const alreadyExists = state.bids.some((b) => b.id === event.latestBid.id);
      if (!alreadyExists) {
        state.bids = [event.latestBid, ...state.bids];
      }
    }

    renderAuctionDetail();
    renderBidsHistory();

    // Efecto visual de destello sobre el precio al recibir una puja en vivo
    const priceEl = document.getElementById('detail-current-price');
    if (priceEl) {
      priceEl.classList.remove('animate__animated', 'animate__flash');
      void priceEl.offsetWidth;
      priceEl.classList.add('animate__animated', 'animate__flash');
    }

    if (event.extendedAntiSniping) {
      showInfoToast('¡Anti-sniping activado! +10 segundos añadidos');
    }
  });

  window.addEventListener('beforeunload', () => {
    state.wsClient?.deactivate();
  });
}

loadAuctionDetail();
  } catch (err) {
    showErrorAlert('No se pudo realizar la puja', err.message);
  }
}

document.getElementById('detail-bid-controls').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-detail-add-inc]');
  if (!btn || !state.auction) return;
  const inc = Number(btn.dataset.detailAddInc);
  const currentPrice = Number(state.auction.currentPrice ?? state.auction.startingPrice ?? 0);
  const input = document.getElementById('detail-custom-bid-input');
  if (input) {
    input.value = (currentPrice + inc).toFixed(2);
    updateBidBreakdown();
  }
});

document.getElementById('detail-bid-controls').addEventListener('input', (e) => {
  if (e.target.id === 'detail-custom-bid-input') {
    updateBidBreakdown();
  }
});

document.getElementById('detail-bid-controls').addEventListener('submit', (e) => {
  if (e.target.id !== 'detail-bid-form') return;
  e.preventDefault();
  const input = document.getElementById('detail-custom-bid-input');
  const amount = Number(input.value);
  const a = state.auction;
  const currentPrice = Number(a.currentPrice ?? a.startingPrice ?? 0);
  const minInc = calculateMinIncrement(Number(a.startingPrice ?? 0));
  const minNextBid = Number(a.minNextBid ?? (currentPrice + minInc));

  if (Number.isNaN(amount) || amount < minNextBid) {
    showErrorAlert(
      'Importe insuficiente',
      `Tu puja debe ser de al menos ${formatCurrency(minNextBid)} (actual: ${formatCurrency(currentPrice)} + incremento mínimo: ${formatCurrency(minInc)}).`
    );
    return;
  }

  submitBid(amount);
});

document.getElementById('btn-detail-watchlist')?.addEventListener('click', async (e) => {
  if (!auth.isLoggedIn) {
    showAuthRequiredAlert();
    return;
  }
  const btn = e.currentTarget;
  try {
    await auctionService.addToWatchlist(auth.user.id, state.auction.id);
    btn.classList.replace('btn-light', 'btn-danger');
    btn.innerHTML = '<i class="bi bi-heart-fill me-1"></i>Guardada';
    showSuccessToast('Añadida a tu Watchlist');
  } catch (err) {
    const rawMsg = err?.message || '';
    const friendlyMsg = /SCHEDULED|ACTIVE|DRAFT|ENDED/i.test(rawMsg)
      ? 'Esta subasta ya ha finalizado o no está disponible para seguirla.'
      : rawMsg || 'No se pudo guardar esta subasta en tu lista de seguimiento.';
    showErrorAlert('No se pudo añadir a tu Watchlist', friendlyMsg);
  }
});

function connectAuctionWebSocket(auctionId) {
  if (state.wsClient) return;

  state.wsClient = wsService.subscribeToAuction(auctionId, (event) => {
    if (!state.auction) return;

    state.auction = {
      ...state.auction,
      currentPrice: event.currentPrice,
      minNextBid: event.minNextBid,
      bidCount: event.bidCount,
      winnerUsername: event.winnerUsername,
      endsAt: event.endsAt,
      status: event.status,
    };

    if (event.latestBid) {
      const alreadyExists = state.bids.some((b) => b.id === event.latestBid.id);
      if (!alreadyExists) {
        state.bids = [event.latestBid, ...state.bids];
      }
    }

    renderAuctionDetail();
    renderBidsHistory();

    // Efecto visual de destello sobre el precio al recibir una puja en vivo
    const priceEl = document.getElementById('detail-current-price');
    if (priceEl) {
      priceEl.classList.remove('animate__animated', 'animate__flash');
      void priceEl.offsetWidth;
      priceEl.classList.add('animate__animated', 'animate__flash');
    }

    if (event.extendedAntiSniping) {
      showInfoToast('¡Anti-sniping activado! +10 segundos añadidos');
    }
  });

  window.addEventListener('beforeunload', () => {
    state.wsClient?.deactivate();
  });
}

loadAuctionDetail();
