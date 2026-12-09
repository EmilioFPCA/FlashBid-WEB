import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import 'animate.css';
import '../../styles/custom.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

import { renderHeader, initHeader } from '../../components/layout/header.js';
import { renderFooter } from '../../components/layout/footer.js';
import { auth } from '../../state/auth.js';
import { auctionService } from '../../services/auctionService.js';
import { getRemainingSeconds } from '../../components/auctionCard.js';
import { formatCurrency } from '../../utils/formatters.js';
import { showErrorAlert } from '../../utils/alerts.js';

const DEFAULT_IMG =
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=200&q=80';

const state = {
  rows: [],
  filter: 'ALL',
};

function mountHeader() {
  document.getElementById('app-header').innerHTML = renderHeader({ activePage: 'my-bids' });
  initHeader({
    activePage: 'my-bids',
    onAuthChange: () => loadMyBids(),
  });
}

mountHeader();
document.getElementById('app-footer').innerHTML = renderFooter();

async function loadMyBids() {
  const statusBox = document.getElementById('my-bids-status');
  const tableWrap = document.getElementById('my-bids-table-wrap');

  if (!auth.isLoggedIn || !auth.user?.id) {
    tableWrap.classList.add('d-none');
    statusBox.className = 'card border shadow-sm rounded-3 p-5 text-center';
    statusBox.innerHTML = `
      <div class="text-primary-brand fs-2 mb-2"><i class="bi bi-hammer"></i></div>
      <h2 class="h5 fw-bold mb-1">Inicia sesión para ver tus pujas</h2>
      <p class="small text-secondary mb-3">Consulta tu historial de pujas y compras en FlashBid.</p>
      <div><a href="/src/pages/auth/index.html" class="btn btn-primary btn-sm px-4">Ir a Login / Registro</a></div>`;
    return;
  }

  try {
    const [bids, auctions] = await Promise.all([
      auctionService.getBidsByUser(auth.user.id),
      auctionService.getAuctions({ status: '' }),
    ]);

    const byId = new Map(auctions.map((a) => [Number(a.id), a]));
    const userId = Number(auth.user.id);

    state.rows = bids.map((b) => {
      const auction = byId.get(Number(b.auctionId));
      let status = 'OUTBID';
      if (auction) {
        const ended = auction.status === 'ENDED' || getRemainingSeconds(auction) <= 0;
        const isWinner = Number(auction.winnerId) === userId;
        if (ended && isWinner) status = 'WON';
        else if (!ended && isWinner) status = 'WINNING';
      }
      return {
        auctionId: b.auctionId,
        title: auction?.title || b.auctionTitle || `Subasta #${b.auctionId}`,
        category: auction?.categoryName || 'General',
        imageUrl: auction?.imageUrl || DEFAULT_IMG,
        myBid: Number(b.amount),
        currentPrice: Number(auction?.currentPrice ?? b.amount),
        createdAt: b.createdAt ? new Date(b.createdAt).toLocaleString('es-ES') : '—',
        status,
      };
    });

    renderBids();
  } catch (err) {
    tableWrap.classList.add('d-none');
    statusBox.className = 'card border border-danger border-opacity-25 shadow-sm rounded-3 p-5 text-center';
    statusBox.innerHTML = `
      <div class="text-danger fs-2 mb-2"><i class="bi bi-wifi-off"></i></div>
      <h2 class="h5 fw-bold mb-1">No se pudieron cargar tus pujas</h2>
      <p class="small text-secondary mb-3">${err.message}</p>
      <div><button type="button" class="btn btn-primary btn-sm" id="btn-retry-my-bids">Reintentar</button></div>`;
    document.getElementById('btn-retry-my-bids')?.addEventListener('click', loadMyBids);
    showErrorAlert('Error al cargar tus pujas', err.message);
  }
}

function renderBids() {
  const statusBox = document.getElementById('my-bids-status');
  const tableWrap = document.getElementById('my-bids-table-wrap');
  const tbody = document.getElementById('my-bids-tbody');
  const countEl = document.getElementById('my-bids-count');

  const filtered =
    state.filter === 'ALL'
      ? state.rows
      : state.rows.filter((r) => r.status === state.filter);

  countEl.textContent = `${filtered.length} pujas`;

  if (!filtered.length) {
    tableWrap.classList.add('d-none');
    statusBox.className = 'card border shadow-sm rounded-3 p-5 text-center';
    statusBox.innerHTML = `
      <div class="text-secondary fs-2 mb-2"><i class="bi bi-hammer"></i></div>
      <h2 class="h6 fw-bold mb-1">No hay pujas en esta categoría</h2>
      <p class="small text-secondary mb-0">Entra en una subasta activa del catálogo para participar.</p>`;
    return;
  }

  statusBox.classList.add('d-none');
  tableWrap.classList.remove('d-none');

  const statusMap = {
    WINNING: '<span class="badge bg-success bg-opacity-10 text-success">Vas ganando</span>',
    OUTBID: '<span class="badge bg-danger bg-opacity-10 text-danger">Superada</span>',
    WON: '<span class="badge bg-primary bg-opacity-10 text-primary-brand">Ganada</span>',
  };

  tbody.innerHTML = filtered
    .map(
      (r) => `
      <tr>
        <td>
          <div class="d-flex align-items-center gap-2">
            <img src="${r.imageUrl}" alt="${r.title}" class="rounded border flex-shrink-0" style="width: 42px; height: 42px; object-fit: cover;" />
            <div class="min-w-0">
              <div class="fw-semibold text-truncate" style="max-width: 240px;">${r.title}</div>
              <div class="small text-secondary">${r.category}</div>
            </div>
          </div>
        </td>
        <td class="font-mono-tabular fw-bold text-primary-brand text-nowrap">${formatCurrency(r.myBid)}</td>
        <td class="font-mono-tabular text-nowrap">${formatCurrency(r.currentPrice)}</td>
        <td class="small text-secondary text-nowrap">${r.createdAt}</td>
        <td>${statusMap[r.status] || r.status}</td>
        <td class="text-end text-nowrap">
          <a href="/auction.html?id=${r.auctionId}" class="btn btn-outline-primary btn-sm">Ver sala</a>
        </td>
      </tr>`
    )
    .join('');
}

document.getElementById('my-bids-filters')?.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-bid-filter]');
  if (!btn) return;
  state.filter = btn.dataset.bidFilter;
  document.querySelectorAll('[data-bid-filter]').forEach((b) => {
    b.className = b === btn ? 'btn btn-primary' : 'btn btn-outline-primary';
  });
  renderBids();
});

loadMyBids();
