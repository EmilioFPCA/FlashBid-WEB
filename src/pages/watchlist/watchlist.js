import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import 'animate.css';
import '../../styles/custom.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

import { renderHeader, initHeader } from '../../components/layout/header.js';
import { renderFooter } from '../../components/layout/footer.js';
import { renderAuctionCard } from '../../components/auctionCard.js';
import { startCardCountdowns, handleAuctionCardClick } from '../../components/auctionGrid.js';
import { showAuthRequiredBox, showEmptyBox, showErrorBox } from '../../components/statusBox.js';
import { auctionService } from '../../services/auctionService.js';
import { wsService } from '../../services/wsService.js';
import { auth } from '../../state/auth.js';
import { showErrorAlert } from '../../utils/alerts.js';

const state = {
  items: [],
  timerId: null,
  wsClient: null,
};

function mountHeader() {
  document.getElementById('app-header').innerHTML = renderHeader({ activePage: 'watchlist' });
  initHeader({
    activePage: 'watchlist',
    onAuthChange: () => loadWatchlist(),
  });
}

mountHeader();
document.getElementById('app-footer').innerHTML = renderFooter();

async function loadWatchlist() {
  const statusBox = document.getElementById('watchlist-status-box');
  const grid = document.getElementById('watchlist-grid');

  if (!auth.isLoggedIn || !auth.user?.id) {
    grid.innerHTML = '';
    showAuthRequiredBox(statusBox, {
      icon: 'bi-heart',
      title: 'Inicia sesión para ver tu Watchlist',
      message: 'Guarda tus subastas favoritas para no perderte el cierre.',
    });
    return;
  }

  try {
    state.items = await auctionService.getWatchlist(auth.user.id);
    renderWatchlist();
    if (state.timerId) clearInterval(state.timerId);
    state.timerId = startCardCountdowns('#watchlist-grid');
    connectWebSocket();
  } catch (err) {
    grid.innerHTML = '';
    showErrorBox(statusBox, {
      title: 'No se pudo cargar tu Watchlist',
      message: err.message,
      onRetry: loadWatchlist,
    });
    showErrorAlert('Error al cargar Watchlist', err.message);
  }
}

function renderWatchlist() {
  const statusBox = document.getElementById('watchlist-status-box');
  const grid = document.getElementById('watchlist-grid');
  document.getElementById('watchlist-count-badge').textContent = `${state.items.length} guardadas`;

  if (!state.items.length) {
    grid.innerHTML = '';
    showEmptyBox(statusBox, {
      icon: 'bi-heart',
      title: 'Tu Watchlist está vacía',
      message: 'Pulsa el icono de corazón en cualquier subasta del catálogo para añadirla aquí.',
      actionHtml: '<a href="/index.html" class="btn btn-primary btn-sm">Ir al catálogo</a>',
    });
    return;
  }

  statusBox.classList.add('d-none');
  grid.innerHTML = state.items.map((item) => renderAuctionCard(item.auction)).join('');

  grid.querySelectorAll('[data-watchlist-btn]').forEach((btn) => {
    btn.classList.remove('btn-outline-secondary');
    btn.classList.add('btn-danger');
    btn.title = 'Quitar de Watchlist';
    btn.innerHTML = '<i class="bi bi-heart-fill"></i>';
  });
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
        winnerId: event.winnerUsername === auth.user?.username ? auth.user?.id : null,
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

document.getElementById('watchlist-grid').addEventListener('click', (e) => {
  handleAuctionCardClick({
    event: e,
    getAuctionById: (id) => state.items.find((i) => Number(i.auction.id) === id)?.auction,
    onBidSuccess: loadWatchlist,
    watchlistMode: 'remove',
    onWatchlistRemoved: (auctionId) => {
      state.items = state.items.filter((item) => Number(item.auction.id) !== auctionId);
      renderWatchlist();
    },
  });
});

loadWatchlist();
