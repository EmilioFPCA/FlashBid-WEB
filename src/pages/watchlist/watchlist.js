import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import 'animate.css';
import '../../styles/custom.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

import { renderHeader, initHeader } from '../../components/layout/header.js';
import { renderFooter } from '../../components/layout/footer.js';
import { renderAuctionCard } from '../../components/auctionCard.js';
import { auctionService } from '../../services/auctionService.js';
import { wsService } from '../../services/wsService.js';
import { auth } from '../../state/auth.js';
import { formatCountdown, formatCurrency } from '../../utils/formatters.js';
import { FlashSwal, showErrorAlert, showInfoToast, showSuccessToast } from '../../utils/alerts.js';

const state = {
  items: [],
  timerId: null,
  wsClient: null,
};

function mountHeader() {
  document.getElementById('app-header').innerHTML = renderHeader({ activePage: 'watchlist' });
  initHeader({
    activePage: 'watchlist',
    onAuthChange: () => {
      loadWatchlist();
    },
  });
}

mountHeader();
document.getElementById('app-footer').innerHTML = renderFooter();

async function loadWatchlist() {
  const statusBox = document.getElementById('watchlist-status-box');
  const grid = document.getElementById('watchlist-grid');

  if (!auth.isLoggedIn || !auth.user?.id) {
    grid.innerHTML = '';
    statusBox.className = 'card border shadow-sm rounded-3 p-5 text-center';
    statusBox.innerHTML = `
      <div class="text-primary-brand fs-2 mb-2"><i class="bi bi-heart"></i></div>
      <h2 class="h5 fw-bold mb-1">Inicia sesión para ver tu Watchlist</h2>
      <p class="small text-secondary mb-3">Guarda tus subastas favoritas para no perderte el cierre.</p>
      <div><a href="/src/pages/auth/index.html" class="btn btn-primary btn-sm px-4">Ir a Login / Registro</a></div>`;
    return;
  }

  try {
    state.items = await auctionService.getWatchlist(auth.user.id);
    renderWatchlist();
    startCountdowns();
    connectWebSocket();
  } catch (err) {
    grid.innerHTML = '';
    statusBox.className = 'card border border-danger border-opacity-25 shadow-sm rounded-3 p-5 text-center';
    statusBox.innerHTML = `
      <div class="text-danger fs-2 mb-2"><i class="bi bi-wifi-off"></i></div>
      <h2 class="h5 fw-bold mb-1">No se pudo cargar tu Watchlist</h2>
      <p class="small text-secondary mb-3">${err.message}</p>
      <div><button type="button" class="btn btn-primary btn-sm" id="btn-retry-watchlist">Reintentar</button></div>`;
    document.getElementById('btn-retry-watchlist')?.addEventListener('click', loadWatchlist);
    showErrorAlert('Error al cargar Watchlist', err.message);
  }
}

function renderWatchlist() {
  const statusBox = document.getElementById('watchlist-status-box');
  const grid = document.getElementById('watchlist-grid');
  const countBadge = document.getElementById('watchlist-count-badge');

  countBadge.textContent = `${state.items.length} guardadas`;

  if (!state.items.length) {
    grid.innerHTML = '';
    statusBox.className = 'card border shadow-sm rounded-3 p-5 text-center';
    statusBox.innerHTML = `
      <div class="text-secondary fs-2 mb-2"><i class="bi bi-heart"></i></div>
      <h2 class="h6 fw-bold mb-1">Tu Watchlist está vacía</h2>
      <p class="small text-secondary mb-3">Pulsa el icono de corazón en cualquier subasta del catálogo para añadirla aquí.</p>
      <div><a href="/index.html" class="btn btn-primary btn-sm">Ir al catálogo</a></div>`;
    return;
  }

  statusBox.classList.add('d-none');
  grid.innerHTML = state.items
    .map((item) => renderAuctionCard(item.auction))
    .join('');

  // Marcamos el botón de corazón en rojo para indicar que está guardada y al pulsar se quita
  grid.querySelectorAll('[data-watchlist-btn]').forEach((btn) => {
    btn.classList.remove('btn-outline-secondary');
    btn.classList.add('btn-danger');
    btn.title = 'Quitar de Watchlist';
    btn.innerHTML = '<i class="bi bi-heart-fill"></i>';
  });
}

function startCountdowns() {
  if (state.timerId) clearInterval(state.timerId);
  state.timerId = setInterval(() => {
    document.querySelectorAll('#watchlist-grid article[data-auction-id]').forEach((card) => {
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
      }
    });
  }, 1000);
}

function connectWebSocket() {
  if (state.wsClient) return;
  state.wsClient = wsService.subscribeToCatalog((event) => {
    const idx = state.items.findIndex((item) => Number(item.auction.id) === Number(event.auctionId));
    if (idx === -1) return;
    state.items[idx] = {
      ...state.items[idx],
      auction: {
        ...state.items[idx].auction,
        currentPrice: event.currentPrice,
        minNextBid: event.minNextBid,
        bidCount: event.bidCount,
        winnerUsername: event.winnerUsername,
        endsAt: event.endsAt,
        status: event.status,
      },
    };
    renderWatchlist();
  });

  window.addEventListener('beforeunload', () => {
    state.wsClient?.deactivate();
  });
}

document.getElementById('watchlist-grid').addEventListener('click', async (e) => {
  const watchBtn = e.target.closest('[data-watchlist-btn]');
  if (watchBtn) {
    const auctionId = Number(watchBtn.dataset.auctionId);
    try {
      await auctionService.removeFromWatchlist(auth.user.id, auctionId);
      state.items = state.items.filter((item) => Number(item.auction.id) !== auctionId);
      renderWatchlist();
      showInfoToast('Quitada de tu Watchlist');
    } catch (err) {
      showErrorAlert('No se pudo quitar de Watchlist', err.message);
    }
    return;
  }

  const bidBtn = e.target.closest('[data-quick-bid]');
  if (bidBtn) {
    const auctionId = Number(bidBtn.dataset.auctionId);
    const amount = Number(bidBtn.dataset.bidAmount);
    const found = state.items.find((i) => Number(i.auction.id) === auctionId)?.auction;
    const isLeading =
      found &&
      ((found.winnerId != null && Number(found.winnerId) === Number(auth.user?.id)) ||
        (found.winnerUsername && found.winnerUsername === auth.user?.username));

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
      await loadWatchlist();
    } catch (err) {
      showErrorAlert('No se pudo realizar la puja', err.message);
    } finally {
      bidBtn.disabled = false;
    }
  }
});

loadWatchlist();
