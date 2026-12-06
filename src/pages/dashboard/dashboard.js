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
import { FlashSwal, showInfoToast } from '../../utils/alerts.js';
import { formatCurrency } from '../../utils/formatters.js';
import { renderAuctionCard } from '../../components/auctionCard.js';
import { renderDraftCard } from '../../components/auctionCard.js';

const MODE_STORAGE_KEY = 'flashbid_dashboard_mode';

let activityChartInstance = null;
let distributionChartInstance = null;

// ─── MOCK AUCTIONS (Modo Comprador: en las que estás pujando) ─────────────────
const MOCK_BUYER_AUCTIONS = [
  {
    id: 91,
    title: 'Air Jordan 1 Retro High OG',
    subtitle: 'Talla EU 43 • Caja original precintada',
    category: 'Sneakers',
    startingPrice: 200,
    currentPrice: 248,
    bidCount: 24,
    leaderUsername: '@tu_usuario',
    remainingSeconds: 42,
    totalSeconds: 600,
    imageUrl: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 92,
    title: 'Teclado Mecánico Keychron Q1 Pro',
    subtitle: 'Switches Brown • Layout ISO Español',
    category: 'Tecnología',
    startingPrice: 15,
    currentPrice: 28.5,
    bidCount: 19,
    leaderUsername: '@dev_marta',
    remainingSeconds: 195,
    totalSeconds: 900,
    imageUrl: 'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 94,
    title: 'Vinilo Edición Limitada Daft Punk',
    subtitle: 'Random Access Memories • Doble LP',
    category: 'Coleccionismo',
    startingPrice: 12,
    currentPrice: 19,
    bidCount: 11,
    leaderUsername: '@tu_usuario',
    remainingSeconds: 370,
    totalSeconds: 600,
    imageUrl: 'https://images.unsplash.com/photo-1603048588665-791ca8aea617?auto=format&fit=crop&w=800&q=80',
  },
];

// MOCK Auctions recomendadas (Modo Comprador)
const MOCK_RECOMMENDED_AUCTIONS = [
  {
    id: 95,
    title: 'Nike Dunk Low Panda DS',
    subtitle: 'US 10 • Deadstock precintado',
    category: 'Sneakers',
    startingPrice: 95,
    currentPrice: 95,
    bidCount: 0,
    leaderUsername: '—',
    remainingSeconds: 660,
    totalSeconds: 900,
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 96,
    title: 'Objetivo Canon 50mm f/1.4',
    subtitle: 'EF mount • Estado impecable',
    category: 'Fotografía',
    startingPrice: 110,
    currentPrice: 110,
    bidCount: 0,
    leaderUsername: '—',
    remainingSeconds: 840,
    totalSeconds: 900,
    imageUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 97,
    title: 'Ratón Logitech G Pro X Superlight',
    subtitle: 'Blanco • Precintado de fábrica',
    category: 'Tecnología',
    startingPrice: 45,
    currentPrice: 51,
    bidCount: 7,
    leaderUsername: '@gamer99',
    remainingSeconds: 480,
    totalSeconds: 600,
    imageUrl: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80',
  },
];

// MOCK Auctions (Modo Vendedor: tus salas activas)
const MOCK_SELLER_ACTIVE_AUCTIONS = [
  {
    id: 93,
    title: 'Cámara Analógica Canon AE-1',
    subtitle: 'Objetivo 50mm f/1.8 • Revisada',
    category: 'Fotografía',
    startingPrice: 90,
    currentPrice: 112.5,
    bidCount: 14,
    leaderUsername: '@analog_luis',
    remainingSeconds: 260,
    totalSeconds: 900,
    imageUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 98,
    title: 'Monitor LG UltraGear 27"',
    subtitle: '1440p 144Hz • IPS • Incluye cable DP',
    category: 'Tecnología',
    startingPrice: 160,
    currentPrice: 185,
    bidCount: 9,
    leaderUsername: '@setup_pro',
    remainingSeconds: 590,
    totalSeconds: 900,
    imageUrl: 'https://images.unsplash.com/photo-1547119957-637f8679db1e?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 99,
    title: 'Cascos Sony WH-1000XM5',
    subtitle: 'ANC • Negro • Sin estrenar',
    category: 'Tecnología',
    startingPrice: 160,
    currentPrice: 160,
    bidCount: 0,
    leaderUsername: '—',
    remainingSeconds: 730,
    totalSeconds: 900,
    imageUrl: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=800&q=80',
  },
];

// MOCK Borradores (Modo Vendedor: DRAFT, sin timer real)
const MOCK_SELLER_DRAFTS = [
  {
    id: 100,
    title: 'iPad Air M1 64GB',
    subtitle: 'Gris espacial • Funda incluida',
    category: 'Tecnología',
    startingPrice: 320,
    imageUrl: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 101,
    title: 'Zapatillas Salomon XT-6',
    subtitle: 'EU 42 • Colorway Lunar Rock',
    category: 'Sneakers',
    startingPrice: 80,
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 102,
    title: 'Micrófono Shure MV7',
    subtitle: 'Color negro • Cable XLR+USB',
    category: 'Tecnología',
    startingPrice: 140,
    imageUrl: 'https://images.unsplash.com/photo-1598550473359-433fc3e38028?auto=format&fit=crop&w=800&q=80',
  },
];

// MOCK Historial reciente (Modo Comprador)
const MOCK_BUYER_HISTORY = [
  {
    auctionId: 91,
    title: 'Air Jordan 1 Retro High OG',
    category: 'Sneakers',
    myBid: 248,
    status: 'WINNING',
    when: 'Hace 2 min',
    imageUrl: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=200&q=80',
  },
  {
    auctionId: 92,
    title: 'Teclado Mecánico Keychron Q1 Pro',
    category: 'Tecnología',
    myBid: 26,
    status: 'OUTBID',
    when: 'Hace 8 min',
    imageUrl: 'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=200&q=80',
  },
  {
    auctionId: 84,
    title: 'Casio G-Shock Edición Limitada',
    category: 'Coleccionismo',
    myBid: 115,
    status: 'WON',
    when: 'Ayer, 21:40',
    imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=200&q=80',
  },
  {
    auctionId: 79,
    title: 'Auriculares Sony WH-1000XM4',
    category: 'Tecnología',
    myBid: 165,
    status: 'WON',
    when: 'Hace 3 días',
    imageUrl: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=200&q=80',
  },
];

// ─── MOCK DASHBOARD (KPIs + datos de gráficos por modo) ──────────────────────
const MOCK_DASHBOARD = {
  BUYER: {
    badgeHtml: '<i class="bi bi-hammer me-1"></i>MODO COMPRADOR',
    subtitle: 'Resumen de tus pujas activas, historial reciente y subastas que te podrían interesar.',
    ctaText: '<i class="bi bi-broadcast me-1"></i>Explorar salas',
    ctaHref: '/index.html',
    kpis: [
      {
        label: 'Pujas activas',
        value: '5',
        hint: '3 ganando · 2 superadas',
        icon: 'bi-lightning-charge-fill',
        iconBg: 'rgba(48, 101, 117, 0.12)',
        iconColor: '#306575',
      },
      {
        label: 'Subastas ganadas',
        value: '12',
        hint: '+2 esta semana',
        icon: 'bi-trophy-fill',
        iconBg: 'rgba(22, 163, 74, 0.12)',
        iconColor: '#16A34A',
      },
      {
        label: 'Total invertido',
        value: formatCurrency(648),
        hint: 'Últimos 30 días',
        icon: 'bi-wallet2',
        iconBg: 'rgba(245, 158, 11, 0.15)',
        iconColor: '#D97706',
      },
      {
        label: 'En Watchlist',
        value: '7',
        hint: '2 cierran en < 5 min',
        icon: 'bi-heart-fill',
        iconBg: 'rgba(220, 38, 38, 0.12)',
        iconColor: '#DC2626',
      },
    ],
    mainPanel: {
      title: 'Historial reciente de pujas y compras',
      subtitle: 'Últimas salas en las que has participado o ganado',
      badge: 'Últimos movimientos',
    },
    distributionChart: {
      title: 'Categorías donde más pujas',
      subtitle: 'Distribución de tu actividad',
      labels: ['Sneakers', 'Tecnología', 'Fotografía', 'Coleccionismo'],
      data: [42, 28, 18, 12],
      colors: ['#306575', '#F59E0B', '#16A34A', '#64748B'],
    },
  },

  SELLER: {
    badgeHtml: '<i class="bi bi-tag-fill me-1"></i>MODO VENDEDOR',
    subtitle: 'Controla tus ingresos, rendimiento de ventas, salas activas y borradores listos para lanzar.',
    ctaText: '<i class="bi bi-plus-lg me-1"></i>Nueva subasta',
    ctaHref: '/my-auctions.html?new=1',
    kpis: [
      {
        label: 'Subastas activas',
        value: '3',
        hint: '41 pujas recibidas hoy',
        icon: 'bi-broadcast',
        iconBg: 'rgba(220, 38, 38, 0.12)',
        iconColor: '#DC2626',
      },
      {
        label: 'Borradores (DRAFT)',
        value: '4',
        hint: 'Listos para publicar',
        icon: 'bi-file-earmark-text',
        iconBg: 'rgba(245, 158, 11, 0.15)',
        iconColor: '#D97706',
      },
      {
        label: 'Tasa de venta',
        value: '86%',
        hint: '12 de 14 cerradas con puja',
        icon: 'bi-graph-up-arrow',
        iconBg: 'rgba(48, 101, 117, 0.12)',
        iconColor: '#306575',
      },
      {
        label: 'Ingresos totales',
        value: formatCurrency(1420),
        hint: 'Últimos 30 días',
        icon: 'bi-cash-stack',
        iconBg: 'rgba(22, 163, 74, 0.12)',
        iconColor: '#16A34A',
      },
    ],
    activityChart: {
      title: 'Ingresos de los últimos 7 días (€)',
      subtitle: 'Importe cerrado por día en tus subastas',
      type: 'line',
      labels: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
      datasetLabel: 'Ingresos (€)',
      data: [120, 85, 240, 190, 310, 275, 200],
      color: '#16A34A',
    },
    distributionChart: {
      title: 'Estado de tus subastas',
      subtitle: 'Histórico del último mes',
      labels: ['Vendidas (ENDED)', 'Activas (ACTIVE)', 'Borradores (DRAFT)'],
      data: [12, 3, 4],
      colors: ['#16A34A', '#306575', '#F59E0B'],
    },
  },
};

// ─── RENDER KPIs ─────────────────────────────────────────────────────────────

function renderKpis(kpis) {
  const container = document.getElementById('kpi-grid');
  container.innerHTML = kpis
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

// ─── RENDER HISTORIAL (Comprador) y GRÁFICOS (Chart.js) ──────────────────────

function renderBuyerHistory() {
  const statusMap = {
    WINNING: { label: 'Vas ganando', cls: 'bg-success bg-opacity-10 text-success' },
    OUTBID:  { label: 'Superada',    cls: 'bg-danger bg-opacity-10 text-danger' },
    WON:     { label: 'Ganada',      cls: 'bg-primary bg-opacity-10 text-primary-brand' },
  };

  const rows = MOCK_BUYER_HISTORY.map((item) => {
    const st = statusMap[item.status] ?? statusMap.WON;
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
        <td class="font-mono-tabular fw-bold text-nowrap">${formatCurrency(item.myBid)}</td>
        <td class="text-nowrap"><span class="badge ${st.cls}">${st.label}</span></td>
        <td class="text-end text-nowrap">
          <a href="/auction.html?id=${item.auctionId}" class="btn btn-outline-primary btn-sm">
            ${item.status === 'WON' ? 'Ver detalle' : 'Ir a sala'}
          </a>
        </td>
      </tr>`;
  }).join('');

  document.getElementById('buyer-history-container').innerHTML = `
    <div class="table-responsive">
      <table class="table table-hover align-middle mb-0">
        <thead class="table-light">
          <tr class="small text-secondary">
            <th>Subasta</th>
            <th>Tu puja</th>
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

  const historyBox = document.getElementById('buyer-history-container');
  const sellerChartBox = document.getElementById('seller-chart-container');

  if (mode === 'BUYER') {
    document.getElementById('main-panel-title').textContent = data.mainPanel.title;
    document.getElementById('main-panel-subtitle').textContent = data.mainPanel.subtitle;
    document.getElementById('main-panel-badge').textContent = data.mainPanel.badge;
    historyBox.classList.remove('d-none');
    sellerChartBox.classList.add('d-none');
    renderBuyerHistory();
  } else {
    document.getElementById('main-panel-title').textContent = data.activityChart.title;
    document.getElementById('main-panel-subtitle').textContent = data.activityChart.subtitle;
    document.getElementById('main-panel-badge').textContent = 'Últimos 7 días';
    historyBox.classList.add('d-none');
    sellerChartBox.classList.remove('d-none');

    const activityCtx = document.getElementById('activity-chart');
    activityChartInstance = new Chart(activityCtx, {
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

  const distributionCtx = document.getElementById('distribution-chart');
  distributionChartInstance = new Chart(distributionCtx, {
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
}

// ─── RENDER CARDS (secciones inferiores con tarjetas reales) ──────────────────

function renderSectionHeader(title, badge, badgeClass) {
  return `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h2 class="h5 fw-bold mb-0">${title}</h2>
      <span class="badge ${badgeClass}">${badge}</span>
    </div>`;
}

function renderCards(mode) {
  const listsGrid = document.getElementById('lists-grid');

  if (mode === 'BUYER') {
    const buyerCards = MOCK_BUYER_AUCTIONS.map(renderAuctionCard).join('');
    const recommendedCards = MOCK_RECOMMENDED_AUCTIONS.map(renderAuctionCard).join('');

    listsGrid.innerHTML = `
      <div class="col-12">
        <div class="card border shadow-sm rounded-3">
          <div class="card-body p-3 p-md-4">
            ${renderSectionHeader(
              'Subastas en curso donde participas',
              '<i class="bi bi-broadcast me-1"></i>En directo',
              'bg-danger bg-opacity-10 text-danger'
            )}
            <div class="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-3">
              ${buyerCards}
            </div>
          </div>
        </div>
      </div>
      <div class="col-12">
        <div class="card border shadow-sm rounded-3">
          <div class="card-body p-3 p-md-4">
            ${renderSectionHeader(
              'Te podrían interesar',
              'Según tus pujas',
              'bg-warning bg-opacity-25 text-dark'
            )}
            <div class="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-3">
              ${recommendedCards}
            </div>
          </div>
        </div>
      </div>`;
  } else {
    const activeCards = MOCK_SELLER_ACTIVE_AUCTIONS.map(renderAuctionCard).join('');
    const draftCards = MOCK_SELLER_DRAFTS.map(renderDraftCard).join('');

    listsGrid.innerHTML = `
      <div class="col-12">
        <div class="card border shadow-sm rounded-3">
          <div class="card-body p-3 p-md-4">
            ${renderSectionHeader(
              'Tus subastas activas ahora',
              '<i class="bi bi-broadcast me-1"></i>En directo',
              'bg-danger bg-opacity-10 text-danger'
            )}
            <div class="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-3">
              ${activeCards}
            </div>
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
            <div class="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-3">
              ${draftCards}
            </div>
          </div>
        </div>
      </div>`;
  }
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

function updateModeButtons(mode) {
  const buyerBtn = document.getElementById('btn-mode-buyer');
  const sellerBtn = document.getElementById('btn-mode-seller');
  buyerBtn.className = mode === 'BUYER' ? 'btn btn-light fw-semibold' : 'btn btn-outline-light';
  sellerBtn.className = mode === 'SELLER' ? 'btn btn-light fw-semibold' : 'btn btn-outline-light';
}

function applyDashboardMode(mode) {
  const safeMode = mode === 'SELLER' ? 'SELLER' : 'BUYER';
  localStorage.setItem(MODE_STORAGE_KEY, safeMode);

  const data = MOCK_DASHBOARD[safeMode];
  document.getElementById('dashboard-mode-badge').innerHTML = data.badgeHtml;
  document.getElementById('dashboard-subtitle').textContent = data.subtitle;

  const cta = document.getElementById('dashboard-primary-cta');
  cta.innerHTML = data.ctaText;
  cta.href = data.ctaHref;

  const greetingEl = document.getElementById('dashboard-greeting');
  if (greetingEl) {
    greetingEl.textContent = auth.isLoggedIn ? `Hola, @${auth.username}` : 'Vista previa';
  }

  updateModeButtons(safeMode);
  renderKpis(data.kpis);
  renderMainPanelAndCharts(safeMode, data);
  renderCards(safeMode);
}

/**
 * Pop-up bloqueante inicial con SweetAlert2 para elegir enfoque Comprador o Vendedor.
 */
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

// ─── INICIALIZACIÓN ──────────────────────────────────────────────────────────

document.getElementById('app-header').innerHTML = renderHeader({ activePage: 'dashboard' });
document.getElementById('app-footer').innerHTML = renderFooter();
initHeader({ activePage: 'dashboard' });

document.querySelectorAll('[data-mode]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode = btn.dataset.mode;
    applyDashboardMode(mode);
    showInfoToast(mode === 'SELLER' ? 'Cambiado a Modo Vendedor' : 'Cambiado a Modo Comprador');
  });
});

document.getElementById('btn-reopen-mode-modal')?.addEventListener('click', askInitialMode);

const savedMode = localStorage.getItem(MODE_STORAGE_KEY);
if (savedMode === 'BUYER' || savedMode === 'SELLER') {
  applyDashboardMode(savedMode);
} else {
  // Renderiza un estado base de fondo mientras el modal bloquea la pantalla
  applyDashboardMode('BUYER');
  askInitialMode();
}
