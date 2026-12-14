import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import 'animate.css';
import '../../styles/custom.css';
import './dashboard.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

import Chart from 'chart.js/auto';

import { renderHeader, initHeader } from '../../components/layout/header.js';
import { renderFooter } from '../../components/layout/footer.js';
import { auth } from '../../state/auth.js';
import { auctionService } from '../../services/auctionService.js';
import { wsService } from '../../services/wsService.js';
import { FlashSwal, showErrorAlert, showInfoToast, showSuccessToast } from '../../utils/alerts.js';
import { formatCurrency } from '../../utils/formatters.js';
import { renderAuctionCard, renderDraftCard, getRemainingSeconds } from '../../components/auctionCard.js';
import { startCardCountdowns, handleAuctionCardClick } from '../../components/auctionGrid.js';

const MODE_STORAGE_KEY = 'flashbid_dashboard_mode';
const DEFAULT_IMG =
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=200&q=80';

let activityChartInstance = null;
let distributionChartInstance = null;
let buyerOutcomesChartInstance = null;

const state = {
  mode: 'BUYER',
  historyFilter: 'ALL', // 'ALL' | 'BIDS' | 'PURCHASES'
  allAuctions: [],
  userBids: [],
  sellerAuctions: [],
  watchlist: [],
  timerId: null,
  wsClient: null,
};

// ─── HEADER & FOOTER ─────────────────────────────────────────────────────────

function mountHeader() {
  document.getElementById('app-header').innerHTML = renderHeader({ activePage: 'dashboard' });
  initHeader({
    activePage: 'dashboard',
    onAuthChange: () => {
      loadDashboardData();
    },
  });
}

mountHeader();
document.getElementById('app-footer').innerHTML = renderFooter();

// ─── CARGA DE DATOS REALES DESDE API ─────────────────────────────────────────

async function loadDashboardData() {
  if (!auth.isLoggedIn || !auth.user?.id) {
    document.getElementById('kpi-grid').innerHTML = '';
    document.getElementById('lists-grid').innerHTML = `
      <div class="col-12">
        <div class="card border shadow-sm rounded-3 p-5 text-center">
          <div class="text-primary-brand fs-2 mb-2"><i class="bi bi-person-lock"></i></div>
          <h2 class="h5 fw-bold mb-1">Inicia sesión para ver tu Dashboard</h2>
          <p class="small text-secondary mb-3">Necesitas una cuenta activa para consultar tus pujas, ventas y favoritos.</p>
          <div><a href="/src/pages/auth/index.html" class="btn btn-primary btn-sm px-4">Ir a Login / Registro</a></div>
        </div>
      </div>`;
    return;
  }

  try {
    const [allAuctions, userBids, sellerAuctions, watchlist] = await Promise.all([
      auctionService.getAuctions({ status: '' }),
      auctionService.getBidsByUser(auth.user.id),
      auctionService.getAuctionsBySeller(auth.user.id),
      auctionService.getWatchlist(auth.user.id),
    ]);

    state.allAuctions = allAuctions;
    state.userBids = userBids;
    state.sellerAuctions = sellerAuctions;
    state.watchlist = watchlist;

    applyDashboardMode(state.mode);
    if (state.timerId) clearInterval(state.timerId);
    state.timerId = startCardCountdowns('#lists-grid');
    connectDashboardWebSocket();
  } catch (err) {
    showErrorAlert('Error al cargar el Dashboard', err.message);
  }
}

function connectDashboardWebSocket() {
  if (state.wsClient) return;
  state.wsClient = wsService.subscribeToCatalog(() => {
    if (auth.isLoggedIn) {
      loadDashboardData();
    }
  });
  window.addEventListener('beforeunload', () => {
    state.wsClient?.deactivate();
  });
}

// ─── CÁLCULO DE MÉTRICAS REALES ──────────────────────────────────────────────

function buildBuyerMetrics() {
  const userId = Number(auth.user.id);
  const byId = new Map(state.allAuctions.map((a) => [Number(a.id), a]));

  // Subastas únicas en las que ha pujado el usuario
  const participatedIds = [...new Set(state.userBids.map((b) => Number(b.auctionId)))];
  const participatedAuctions = participatedIds.map((id) => byId.get(id)).filter(Boolean);

  const activeParticipating = participatedAuctions.filter(
    (a) => a.status === 'ACTIVE' && getRemainingSeconds(a) > 0
  );
  const winningNow = activeParticipating.filter((a) => Number(a.winnerId) === userId);
  const outbidNow = activeParticipating.length - winningNow.length;

  const isEndedAuction = (a) =>
    a.status === 'ENDED' || (a.status === 'ACTIVE' && getRemainingSeconds(a) <= 0);

  const wonAuctions = state.allAuctions.filter(
    (a) => isEndedAuction(a) && Number(a.winnerId) === userId
  );
  const lostAuctions = participatedAuctions.filter(
    (a) => isEndedAuction(a) && Number(a.winnerId) !== userId
  );
  const totalFinished = wonAuctions.length + lostAuctions.length;
  const winRate = totalFinished > 0 ? Math.round((wonAuctions.length / totalFinished) * 100) : 0;
  const totalSpent = wonAuctions.reduce((sum, a) => sum + Number(a.currentPrice ?? 0), 0);

  const closingSoonWatch = state.watchlist.filter(
    (w) => w.auction?.status === 'ACTIVE' && getRemainingSeconds(w.auction) > 0 && getRemainingSeconds(w.auction) <= 300
  ).length;

  // Todas las interacciones de puja del usuario (sin recortar antes de filtrar)
  const bidHistory = [...state.userBids]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .map((b) => {
      const auction = byId.get(Number(b.auctionId));
      const amount = Number(b.amount);
      let status = 'OUTBID';
      if (auction) {
        const ended = isEndedAuction(auction);
        const isWinner = Number(auction.winnerId) === userId;
        const isTopBid = amount >= Number(auction.currentPrice ?? 0);
        if (ended && isWinner && isTopBid) status = 'WINNING_BID';
        else if (ended) status = 'LOST';
        else if (!ended && isWinner && isTopBid) status = 'WINNING';
      }
      return {
        type: 'BID',
        auctionId: b.auctionId,
        title: auction?.title || b.auctionTitle || `Subasta #${b.auctionId}`,
        category: auction?.categoryName || 'General',
        amount,
        status,
        timestamp: b.createdAt ? new Date(b.createdAt).getTime() : 0,
        when: b.createdAt ? new Date(b.createdAt).toLocaleString('es-ES') : '—',
        imageUrl: auction?.imageUrl || DEFAULT_IMG,
      };
    });

  // Compras reales: subastas finalizadas que el usuario ha ganado y pagado
  const purchaseHistory = [...wonAuctions]
    .sort((a, b) => new Date(b.endsAt || b.createdAt || 0) - new Date(a.endsAt || a.createdAt || 0))
    .map((a) => {
      const dateStr = a.endsAt || a.createdAt;
      return {
        type: 'PURCHASE',
        auctionId: a.id,
        title: a.title || `Subasta #${a.id}`,
        category: a.categoryName || 'General',
        amount: Number(a.currentPrice ?? 0),
        status: 'WON',
        timestamp: dateStr ? new Date(dateStr).getTime() : 0,
        when: dateStr ? new Date(dateStr).toLocaleString('es-ES') : '—',
        imageUrl: a.imageUrl || DEFAULT_IMG,
      };
    });

  // Distribución por categorías de pujas del usuario
  const catCounts = new Map();
  participatedAuctions.forEach((a) => {
    const name = a.categoryName || 'General';
    catCounts.set(name, (catCounts.get(name) || 0) + 1);
  });
  const catLabels = catCounts.size ? [...catCounts.keys()] : ['Sin pujas aún'];
  const catData = catCounts.size ? [...catCounts.values()] : [1];

  // Recomendadas: subastas activas donde el usuario NO es vendedor ni ha pujado
  const participatedSet = new Set(participatedIds);
  const recommended = state.allAuctions
    .filter(
      (a) =>
        a.status === 'ACTIVE' &&
        getRemainingSeconds(a) > 0 &&
        Number(a.sellerId) !== userId &&
        !participatedSet.has(Number(a.id))
    )
    // TODO: Priorizar las categorías donde más ha pujado el usuario
    // .sort((a, b) => (catCounts.get(b.categoryName) || 0) - (catCounts.get(a.categoryName) || 0))
    .slice(0, 3);

  return {
    badgeHtml: '<i class="bi bi-hammer me-1"></i>MODO COMPRADOR',
    subtitle: 'Resumen real de tus pujas activas, historial reciente y subastas disponibles.',
    ctaText: '<i class="bi bi-broadcast me-1"></i>Explorar salas',
    ctaHref: '/index.html',
    kpis: [
      {
        label: 'Pujas activas',
        value: String(activeParticipating.length),
        hint: `${winningNow.length} ganando · ${outbidNow} superadas`,
        icon: 'bi-lightning-charge-fill',
        iconBg: 'rgba(48, 101, 117, 0.12)',
        iconColor: '#306575',
      },
      {
        label: 'Subastas ganadas',
        value: String(wonAuctions.length),
        hint: `${state.userBids.length} pujas totales enviadas`,
        icon: 'bi-trophy-fill',
        iconBg: 'rgba(22, 163, 74, 0.12)',
        iconColor: '#16A34A',
      },
      {
        label: 'Total ganado',
        value: formatCurrency(totalSpent),
        hint: 'Importe en subastas ganadas',
        icon: 'bi-wallet2',
        iconBg: 'rgba(245, 158, 11, 0.15)',
        iconColor: '#D97706',
      },
      {
        label: 'En Watchlist',
        value: String(state.watchlist.length),
        hint: `${closingSoonWatch} cierran en < 5 min`,
        icon: 'bi-heart-fill',
        iconBg: 'rgba(220, 38, 38, 0.12)',
        iconColor: '#DC2626',
      },
    ],
    mainPanel: {
      title: 'Historial de pujas y compras',
      subtitle: 'Cada puja realizada y todas las subastas que has ganado',
      badge: `${bidHistory.length} pujas · ${purchaseHistory.length} compras`,
    },
    history: { bidHistory, purchaseHistory },
    distributionChart: {
      title: 'Categorías donde más pujas',
      subtitle: 'Distribución real de tu actividad',
      labels: catLabels,
      data: catData,
      colors: ['#306575', '#F59E0B', '#16A34A', '#64748B', '#DC2626', '#0EA5E9'],
    },
    outcomesChart: {
      hasResults: totalFinished > 0,
      won: wonAuctions.length,
      lost: lostAuctions.length,
      winRate,
      labels: totalFinished > 0 ? ['Ganadas', 'Perdidas'] : ['Sin subastas cerradas'],
      data: totalFinished > 0 ? [wonAuctions.length, lostAuctions.length] : [1],
      colors: totalFinished > 0 ? ['#16A34A', '#DC2626'] : ['#CBD5E1'],
    },
    activeParticipating,
    recommended,
  };
}

function buildSellerMetrics() {
  const active = state.sellerAuctions.filter((a) => a.status === 'ACTIVE' && getRemainingSeconds(a) > 0);
  const drafts = state.sellerAuctions.filter((a) => a.status === 'DRAFT');
  const ended = state.sellerAuctions.filter((a) => a.status === 'ENDED' || (a.status === 'ACTIVE' && getRemainingSeconds(a) <= 0));
  const sold = ended.filter((a) => a.bidCount > 0);

  const totalBidsReceived = active.reduce((s, a) => s + Number(a.bidCount ?? 0), 0);
  const totalRevenue = sold.reduce((s, a) => s + Number(a.currentPrice ?? 0), 0);
  const sellRate = ended.length > 0 ? Math.round((sold.length / ended.length) * 100) : 0;

  // Ingresos últimos 7 días
  const dayLabels = [];
  const dayTotals = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    dayLabels.push(d.toLocaleDateString('es-ES', { weekday: 'short' }));
    const sum = sold
      .filter((a) => (a.endsAt || a.createdAt || '').slice(0, 10) === key)
      .reduce((acc, a) => acc + Number(a.currentPrice ?? 0), 0);
    dayTotals.push(sum);
  }

  return {
    badgeHtml: '<i class="bi bi-tag-fill me-1"></i>MODO VENDEDOR',
    subtitle: 'Controla tus ingresos reales, salas activas y borradores listos para publicar.',
    ctaText: '<i class="bi bi-plus-lg me-1"></i>Ver catálogo',
    ctaHref: '/index.html',
    kpis: [
      {
        label: 'Subastas activas',
        value: String(active.length),
        hint: `${totalBidsReceived} pujas recibidas en vivo`,
        icon: 'bi-broadcast',
        iconBg: 'rgba(220, 38, 38, 0.12)',
        iconColor: '#DC2626',
      },
      {
        label: 'Borradores (DRAFT)',
        value: String(drafts.length),
        hint: 'Listos para publicar',
        icon: 'bi-file-earmark-text',
        iconBg: 'rgba(245, 158, 11, 0.15)',
        iconColor: '#D97706',
      },
      {
        label: 'Tasa de venta',
        value: `${sellRate}%`,
        hint: `${sold.length} de ${ended.length} cerradas con puja`,
        icon: 'bi-graph-up-arrow',
        iconBg: 'rgba(48, 101, 117, 0.12)',
        iconColor: '#306575',
      },
      {
        label: 'Ingresos totales',
        value: formatCurrency(totalRevenue),
        hint: 'En subastas finalizadas',
        icon: 'bi-cash-stack',
        iconBg: 'rgba(22, 163, 74, 0.12)',
        iconColor: '#16A34A',
      },
    ],
    activityChart: {
      title: 'Ingresos de los últimos 7 días (€)',
      subtitle: 'Importe cerrado por día en tus subastas',
      type: 'line',
      labels: dayLabels,
      datasetLabel: 'Ingresos (€)',
      data: dayTotals,
      color: '#16A34A',
    },
    distributionChart: {
      title: 'Estado de tus subastas',
      subtitle: 'Resumen de tu inventario',
      labels: ['Vendidas', 'Activas', 'Borradores'],
      data: [sold.length, active.length, drafts.length],
      colors: ['#16A34A', '#306575', '#F59E0B'],
    },
    active,
    drafts,
  };
}

// ─── RENDER KPIs, HISTORIAL, GRÁFICOS Y TARJETAS ─────────────────────────────

function renderKpis(kpis) {
  document.getElementById('kpi-grid').innerHTML = kpis
    .map(
      (kpi) => `
      <div class="col">
        <div class="card bg-white dashboard-kpi-card h-100">
          <div class="card-body p-3 d-flex align-items-center justify-content-between gap-3">
            <div>
              <div class="text-secondary small fw-medium mb-1">${kpi.label}</div>
              <div class="h4 fw-bold font-mono-tabular mb-1">${kpi.value}</div>
              <div class="small text-secondary">${kpi.hint}</div>
            </div>
            <div class="dashboard-kpi-icon flex-shrink-0" style="background-color:${kpi.iconBg};color:${kpi.iconColor};">
              <i class="bi ${kpi.icon}"></i>
            </div>
          </div>
        </div>
      </div>`
    )
    .join('');
}

function renderBuyerHistory({ bidHistory = [], purchaseHistory = [] }) {
  const container = document.getElementById('buyer-history-container');

  const allItems = [...purchaseHistory, ...bidHistory].sort((a, b) => b.timestamp - a.timestamp);

  const filterBar = `
    <div class="btn-group btn-group-sm mb-3" role="group" aria-label="Filtrar historial">
      <button type="button" class="btn ${state.historyFilter === 'ALL' ? 'btn-primary' : 'btn-outline-primary'}" data-history-filter="ALL">
        Todas (${allItems.length})
      </button>
      <button type="button" class="btn ${state.historyFilter === 'BIDS' ? 'btn-primary' : 'btn-outline-primary'}" data-history-filter="BIDS">
        Pujas (${bidHistory.length})
      </button>
      <button type="button" class="btn ${state.historyFilter === 'PURCHASES' ? 'btn-primary' : 'btn-outline-primary'}" data-history-filter="PURCHASES">
        Compras (${purchaseHistory.length})
      </button>
    </div>`;

  let filtered = allItems;
  if (state.historyFilter === 'PURCHASES') filtered = purchaseHistory;
  else if (state.historyFilter === 'BIDS') filtered = bidHistory;

  if (!filtered.length) {
    const emptyMsg =
      state.historyFilter === 'PURCHASES'
        ? 'Todavía no has ganado ninguna subasta finalizada.'
        : 'No hay pujas registradas con tu cuenta todavía.';
    container.innerHTML = `
      ${filterBar}
      <p class="small text-secondary mb-0">${emptyMsg}</p>`;
    return;
  }

  const statusMap = {
    WINNING:     { label: 'Vas ganando',   cls: 'bg-success bg-opacity-10 text-success' },
    WINNING_BID: { label: 'Puja ganadora', cls: 'bg-success bg-opacity-10 text-success' },
    OUTBID:      { label: 'Superada',      cls: 'bg-danger bg-opacity-10 text-danger' },
    LOST:        { label: 'Finalizada',    cls: 'bg-secondary bg-opacity-10 text-secondary' },
    WON:         { label: 'Comprada',      cls: 'bg-primary bg-opacity-10 text-primary-brand' },
  };

  const amountColLabel =
    state.historyFilter === 'PURCHASES'
      ? 'Pagado'
      : state.historyFilter === 'BIDS'
        ? 'Tu puja'
        : 'Importe';

  const rows = filtered
    .map((item) => {
      const st = statusMap[item.status] ?? statusMap.OUTBID;
      return `
        <tr>
          <td>
            <div class="d-flex align-items-center gap-2">
              <img src="${item.imageUrl}" alt="${item.title}" class="dashboard-history-thumb flex-shrink-0" />
              <div class="min-w-0">
                <div class="fw-semibold text-truncate" style="max-width: 240px;">${item.title}</div>
                <div class="small text-secondary">${item.category} · ${item.when}</div>
              </div>
            </div>
          </td>
          <td class="font-mono-tabular fw-bold text-nowrap">${formatCurrency(item.amount)}</td>
          <td class="text-nowrap"><span class="badge ${st.cls}">${st.label}</span></td>
          <td class="text-end text-nowrap">
            <a href="/auction.html?id=${item.auctionId}" class="btn btn-outline-primary btn-sm">Ver sala</a>
          </td>
        </tr>`;
    })
    .join('');

  container.innerHTML = `
    ${filterBar}
    <div class="table-responsive" style="max-height: 480px; overflow-y: auto;">
      <table class="table table-hover align-middle mb-0">
        <thead class="table-light sticky-top">
          <tr class="small text-secondary">
            <th>Subasta</th>
            <th>${amountColLabel}</th>
            <th>Estado</th>
            <th class="text-end">Acción</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

function renderMainPanelAndCharts(mode, data) {
  if (activityChartInstance) {
    activityChartInstance.destroy();
    activityChartInstance = null;
  }
  if (distributionChartInstance) distributionChartInstance.destroy();
  if (buyerOutcomesChartInstance) {
    buyerOutcomesChartInstance.destroy();
    buyerOutcomesChartInstance = null;
  }

  const historyBox = document.getElementById('buyer-history-container');
  const sellerChartBox = document.getElementById('seller-chart-container');

  if (mode === 'BUYER') {
    document.getElementById('main-panel-title').textContent = data.mainPanel.title;
    document.getElementById('main-panel-subtitle').textContent = data.mainPanel.subtitle;
    document.getElementById('main-panel-badge').textContent = data.mainPanel.badge;
    historyBox.classList.remove('d-none');
    sellerChartBox.classList.add('d-none');
    renderBuyerHistory(data.history);
  } else {
    document.getElementById('main-panel-title').textContent = data.activityChart.title;
    document.getElementById('main-panel-subtitle').textContent = data.activityChart.subtitle;
    document.getElementById('main-panel-badge').textContent = 'Últimos 7 días';
    historyBox.classList.add('d-none');
    sellerChartBox.classList.remove('d-none');

    activityChartInstance = new Chart(document.getElementById('activity-chart'), {
      type: data.activityChart.type,
      data: {
        labels: data.activityChart.labels,
        datasets: [
          {
            label: data.activityChart.datasetLabel,
            data: data.activityChart.data,
            backgroundColor: 'rgba(22, 163, 74, 0.15)',
            borderColor: data.activityChart.color,
            borderWidth: 2,
            tension: 0.35,
            fill: true,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, grid: { color: '#EEF2F5' } },
          x: { grid: { display: false } },
        },
      },
    });
  }

  document.getElementById('distribution-chart-title').textContent = data.distributionChart.title;
  document.getElementById('distribution-chart-subtitle').textContent = data.distributionChart.subtitle;

  distributionChartInstance = new Chart(document.getElementById('distribution-chart'), {
    type: 'doughnut',
    data: {
      labels: data.distributionChart.labels,
      datasets: [
        {
          data: data.distributionChart.data,
          backgroundColor: data.distributionChart.colors,
          borderWidth: 2,
          borderColor: '#FFFFFF',
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '64%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: { boxWidth: 12, padding: 14 },
        },
      },
    },
  });

  const outcomesCard = document.getElementById('buyer-outcomes-card');
  if (mode === 'BUYER' && outcomesCard && data.outcomesChart) {
    outcomesCard.classList.remove('d-none');
    const outcomesSubtitle = document.getElementById('buyer-outcomes-subtitle');
    const outcomesBadge = document.getElementById('buyer-outcomes-badge');

    if (outcomesSubtitle) {
      outcomesSubtitle.textContent = data.outcomesChart.hasResults
        ? `${data.outcomesChart.won} ganadas · ${data.outcomesChart.lost} perdidas`
        : 'Aún no tienes subastas finalizadas';
    }
    if (outcomesBadge) {
      outcomesBadge.textContent = data.outcomesChart.hasResults
        ? `${data.outcomesChart.winRate}% acierto`
        : 'Sin datos';
      outcomesBadge.className = data.outcomesChart.hasResults
        ? 'badge bg-success bg-opacity-10 text-success font-mono-tabular'
        : 'badge bg-light text-secondary border font-mono-tabular';
    }

    buyerOutcomesChartInstance = new Chart(document.getElementById('buyer-outcomes-chart'), {
      type: 'doughnut',
      data: {
        labels: data.outcomesChart.labels,
        datasets: [
          {
            data: data.outcomesChart.data,
            backgroundColor: data.outcomesChart.colors,
            borderWidth: 2,
            borderColor: '#FFFFFF',
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '64%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: { boxWidth: 12, padding: 14 },
          },
        },
      },
    });
  } else if (outcomesCard) {
    outcomesCard.classList.add('d-none');
  }
}

function renderSectionHeader(title, badge, badgeClass) {
  return `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h2 class="h5 fw-bold mb-0">${title}</h2>
      <span class="badge ${badgeClass}">${badge}</span>
    </div>`;
}

function renderCards(mode, data) {
  const listsGrid = document.getElementById('lists-grid');

  if (mode === 'BUYER') {
    const buyerCards = data.activeParticipating.length
      ? data.activeParticipating.map(renderAuctionCard).join('')
      : '<div class="col-12"><p class="small text-secondary mb-0">No estás participando en ninguna subasta activa ahora mismo.</p></div>';
    const recommendedCards = data.recommended.length
      ? data.recommended.map(renderAuctionCard).join('')
      : '<div class="col-12"><p class="small text-secondary mb-0">No hay subastas recomendadas disponibles en este momento.</p></div>';

    listsGrid.innerHTML = `
      <div class="col-12">
        <div class="card border shadow-sm rounded-3">
          <div class="card-body p-3 p-md-4">
            ${renderSectionHeader(
              'Subastas en curso donde participas',
              '<i class="bi bi-broadcast me-1"></i>En directo',
              'bg-danger bg-opacity-10 text-danger'
            )}
            <div class="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-3">${buyerCards}</div>
          </div>
        </div>
      </div>
      <div class="col-12">
        <div class="card border shadow-sm rounded-3">
          <div class="card-body p-3 p-md-4">
            ${renderSectionHeader(
              'Te podrían interesar',
              'Activas ahora',
              'bg-warning bg-opacity-25 text-dark'
            )}
            <div class="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-3">${recommendedCards}</div>
          </div>
        </div>
      </div>`;
  } else {
    const activeCards = data.active.length
      ? data.active.map(renderAuctionCard).join('')
      : '<div class="col-12"><p class="small text-secondary mb-0">No tienes subastas activas en este momento.</p></div>';
    const draftCards = data.drafts.length
      ? data.drafts
          .map((d) =>
            renderDraftCard({
              ...d,
              category: d.categoryName || 'General',
              subtitle: d.subtitle || d.description || 'Borrador pendiente',
              imageUrl: d.imageUrl || DEFAULT_IMG,
            })
          )
          .join('')
      : '<div class="col-12"><p class="small text-secondary mb-0">No tienes borradores pendientes de publicar.</p></div>';

    listsGrid.innerHTML = `
      <div class="col-12">
        <div class="card border shadow-sm rounded-3">
          <div class="card-body p-3 p-md-4">
            ${renderSectionHeader(
              'Tus subastas activas ahora',
              '<i class="bi bi-broadcast me-1"></i>En directo',
              'bg-danger bg-opacity-10 text-danger'
            )}
            <div class="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-3">${activeCards}</div>
          </div>
        </div>
      </div>
      <div class="col-12">
        <div class="card border shadow-sm rounded-3">
          <div class="card-body p-3 p-md-4">
            ${renderSectionHeader(
              'Borradores listos para publicar',
              'DRAFT',
              'bg-secondary bg-opacity-10 text-secondary'
            )}
            <div class="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-3">${draftCards}</div>
          </div>
        </div>
      </div>`;
  }
}

// ─── CAMBIO DE MODO E INICIALIZACIÓN ─────────────────────────────────────────

function updateModeButtons(mode) {
  document.getElementById('btn-mode-buyer').className =
    mode === 'BUYER' ? 'btn btn-light fw-semibold' : 'btn btn-outline-light';
  document.getElementById('btn-mode-seller').className =
    mode === 'SELLER' ? 'btn btn-light fw-semibold' : 'btn btn-outline-light';
}

function applyDashboardMode(mode) {
  const safeMode = mode === 'SELLER' ? 'SELLER' : 'BUYER';
  state.mode = safeMode;
  localStorage.setItem(MODE_STORAGE_KEY, safeMode);

  const data = safeMode === 'SELLER' ? buildSellerMetrics() : buildBuyerMetrics();
  document.getElementById('dashboard-mode-badge').innerHTML = data.badgeHtml;
  document.getElementById('dashboard-subtitle').textContent = data.subtitle;

  const cta = document.getElementById('dashboard-primary-cta');
  cta.innerHTML = data.ctaText;
  cta.href = data.ctaHref;

  const greetingEl = document.getElementById('dashboard-greeting');
  if (greetingEl) {
    greetingEl.textContent = auth.isLoggedIn ? `Hola, @${auth.username}` : 'Sin sesión';
  }

  updateModeButtons(safeMode);

  // En Modo Comprador ocultamos temporalmente las tarjetas KPI superiores; en Vendedor se mantienen
  const kpiSection = document.getElementById('kpi-section');
  if (safeMode === 'BUYER') {
    kpiSection?.classList.add('d-none');
  } else {
    kpiSection?.classList.remove('d-none');
    renderKpis(data.kpis);
  }

  renderMainPanelAndCharts(safeMode, data);
  renderCards(safeMode, data);
}

async function askInitialMode() {
  const result = await FlashSwal.fire({
    icon: 'question',
    iconColor: '#306575',
    title: '¿Cómo vas a usar FlashBid hoy?',
    text: 'Personalizaremos tu Dashboard según tu preferencia. Podrás cambiarlo arriba cuando quieras.',
    allowOutsideClick: false,
    allowEscapeKey: false,
    showDenyButton: true,
    confirmButtonText: '<i class="bi bi-hammer me-1"></i> Modo Comprador',
    confirmButtonColor: '#306575',
    denyButtonText: '<i class="bi bi-tag me-1"></i> Modo Vendedor',
    denyButtonColor: '#F59E0B',
  });

  const chosenMode = result.isDenied ? 'SELLER' : 'BUYER';
  applyDashboardMode(chosenMode);
  showInfoToast(chosenMode === 'SELLER' ? 'Dashboard en Modo Vendedor' : 'Dashboard en Modo Comprador');
}

document.querySelectorAll('[data-mode]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode = btn.dataset.mode;
    applyDashboardMode(mode);
    showInfoToast(mode === 'SELLER' ? 'Cambiado a Modo Vendedor' : 'Cambiado a Modo Comprador');
  });
});

document.getElementById('btn-reopen-mode-modal')?.addEventListener('click', askInitialMode);

// Filtro del historial (Todas / Pujas / Compras)
document.getElementById('buyer-history-container')?.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-history-filter]');
  if (!btn) return;
  state.historyFilter = btn.dataset.historyFilter;
  const buyerData = buildBuyerMetrics();
  renderBuyerHistory(buyerData.history);
});

// Acciones sobre tarjetas dentro del Dashboard (reutiliza auctionGrid.js + publicar borrador)
document.getElementById('lists-grid').addEventListener('click', async (e) => {
  const handled = await handleAuctionCardClick({
    event: e,
    getAuctionById: (id) => state.allAuctions.find((a) => Number(a.id) === id),
    onBidSuccess: loadDashboardData,
    watchlistMode: 'add',
  });
  if (handled) return;

  // Publicar borrador (Modo Vendedor)
  const publishBtn = e.target.closest('.btn-flash');
  const article = publishBtn?.closest('article[data-auction-id]');
  if (!publishBtn || !article || state.mode !== 'SELLER') return;

  const auctionId = Number(article.dataset.auctionId);
  try {
    await auctionService.publishAuction(auctionId);
    showSuccessToast(`Subasta #${auctionId} publicada en directo`);
    await loadDashboardData();
  } catch (err) {
    showErrorAlert('No se pudo publicar la subasta', err.message);
  }
});

const savedMode = localStorage.getItem(MODE_STORAGE_KEY);
if (savedMode === 'BUYER' || savedMode === 'SELLER') {
  state.mode = savedMode;
  loadDashboardData();
} else {
  state.mode = 'BUYER';
  loadDashboardData().then(() => {
    if (auth.isLoggedIn) askInitialMode();
  });
}
