import { calculateMinIncrement, formatCountdown, formatCurrency } from '../utils/formatters.js';
import { auth } from '../state/auth.js';

const DEFAULT_PLACEHOLDER_IMG =
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80';

/**
 * Calcula los segundos restantes a partir de endsAt (ISO) o remainingSeconds.
 */
export function getRemainingSeconds(auction) {
  if (typeof auction.remainingSeconds === 'number') {
    return Math.max(0, auction.remainingSeconds);
  }
  if (auction.endsAt) {
    const diffMs = new Date(auction.endsAt).getTime() - Date.now();
    return Math.max(0, Math.floor(diffMs / 1000));
  }
  return 0;
}

/**
 * Renderiza una tarjeta de borrador (DRAFT) para el modo vendedor.
 * Sin timer, sin barra de progreso, sin botones de puja.
 * Muestra badge BORRADOR + botones Publicar / Editar.
 */
export function renderDraftCard(auction) {
  return `
    <div class="col">
      <article class="card auction-card h-100 bg-white" data-auction-id="${auction.id}">
        <div class="auction-media">
          <img src="${auction.imageUrl}" alt="${auction.title}" loading="lazy">
          <div class="auction-badges-top">
            <span class="badge bg-secondary bg-opacity-75 font-mono-tabular px-2 py-1">
              <i class="bi bi-file-earmark-text me-1"></i>BORRADOR
            </span>
            <span class="badge bg-white text-primary-brand font-mono-tabular shadow-sm">
              LOT #${String(auction.id).padStart(3, '0')}
            </span>
          </div>
        </div>

        <div class="card-body d-flex flex-column gap-2 p-3">
          <div class="d-flex justify-content-between align-items-center small">
            <span class="text-uppercase fw-bold text-primary-brand">${auction.category}</span>
            <span class="badge bg-warning bg-opacity-25 text-dark">Pendiente de publicar</span>
          </div>

          <h2 class="h6 fw-bold mb-0 text-truncate" title="${auction.title}">${auction.title}</h2>
          <p class="small text-secondary mb-1 text-truncate">${auction.subtitle}</p>

          <div class="auction-price-box p-2 d-flex justify-content-between align-items-center mt-auto">
            <div>
              <div class="text-uppercase text-secondary" style="font-size: 0.7rem;">Precio de salida</div>
              <div class="fs-5 fw-bold text-primary-brand font-mono-tabular">
                ${formatCurrency(auction.startingPrice)}
              </div>
            </div>
            <div class="text-end">
              <div class="text-uppercase text-secondary" style="font-size: 0.7rem;">Estado</div>
              <div class="small fw-semibold text-secondary">
                <i class="bi bi-clock-history me-1"></i>Sin publicar
              </div>
            </div>
          </div>
        </div>

        <div class="card-footer bg-white border-top-0 pt-0 pb-3 px-3 d-flex gap-2">
          <button type="button" class="btn btn-flash btn-sm flex-grow-1">
            <i class="bi bi-broadcast me-1"></i>Publicar ahora
          </button>
          <button type="button" class="btn btn-outline-secondary btn-sm" aria-label="Editar borrador">
            <i class="bi bi-pencil"></i>
          </button>
        </div>
      </article>
    </div>
  `;
}

/**
 * Renderiza una tarjeta de subasta flash ("Arena de Subastas") usando Bootstrap 5 limpio.
 */
export function renderAuctionCard(auction) {
  const remainingSeconds = getRemainingSeconds(auction);
  const totalSeconds = auction.totalSeconds || auction.durationSeconds || 900;
  const startingPrice = Number(auction.startingPrice ?? 0);
  const currentPrice = Number(auction.currentPrice ?? startingPrice);
  const minInc = calculateMinIncrement(startingPrice);
  const minNextBid = Number(auction.minNextBid ?? (currentPrice + minInc));
  const categoryLabel = auction.categoryName || auction.category || 'General';
  const leaderLabel = auction.winnerUsername
    ? `@${auction.winnerUsername}`
    : (auction.leaderUsername || 'Sin pujas');
  const imageUrl = auction.imageUrl || DEFAULT_PLACEHOLDER_IMG;
  const subtitle = auction.subtitle || auction.description || 'Subasta flash en directo';

  const isEnded = auction.status === 'ENDED' || remainingSeconds <= 0;
  const isCritical = !isEnded && remainingSeconds <= 30;
  const progressPct = isEnded
    ? 0
    : Math.min(100, Math.max(4, Math.round((remainingSeconds / totalSeconds) * 100)));

  const timerBadgeClass = isEnded
    ? 'bg-secondary'
    : isCritical
      ? 'bg-danger animate__animated animate__pulse animate__infinite'
      : 'bg-dark bg-opacity-75';

  const progressBarClass = isEnded ? 'bg-secondary' : isCritical ? 'bg-danger' : 'bg-primary';

  const snipingPill = isCritical
    ? `<span class="badge auction-sniping-pill">
         <i class="bi bi-shield-fill-check text-warning me-1"></i>Anti-sniping +10s activo
       </span>`
    : '';

  const isOwner = auth.isLoggedIn && auction.sellerId != null && Number(auction.sellerId) === Number(auth.user?.id);
  const canQuickBid = auth.isLoggedIn && !isOwner && !isEnded;

  const quickBidsHtml = canQuickBid
    ? `<div class="row g-2 pt-1">
         <div class="col-4">
           <button type="button" class="btn btn-outline-primary btn-sm w-100 font-mono-tabular fw-semibold"
             data-quick-bid data-auction-id="${auction.id}" data-bid-amount="${minNextBid.toFixed(2)}">
             +${formatCurrency(minInc)}
           </button>
         </div>
         <div class="col-4">
           <button type="button" class="btn btn-outline-primary btn-sm w-100 font-mono-tabular fw-semibold"
             data-quick-bid data-auction-id="${auction.id}" data-bid-amount="${(currentPrice + minInc * 2).toFixed(2)}">
             +${formatCurrency(minInc * 2)}
           </button>
         </div>
         <div class="col-4">
           <button type="button" class="btn btn-flash btn-sm w-100 font-mono-tabular"
             data-quick-bid data-auction-id="${auction.id}" data-bid-amount="${(currentPrice + minInc * 5).toFixed(2)}">
             +${formatCurrency(minInc * 5)}
           </button>
         </div>
       </div>`
    : '';

  const secondaryBadges = Array.isArray(auction.secondaryCategoryNames) && auction.secondaryCategoryNames.length
    ? `<div class="d-flex flex-wrap gap-1">${auction.secondaryCategoryNames
        .map((name) => `<span class="badge bg-light text-secondary border fw-normal">${name}</span>`)
        .join('')}</div>`
    : '';

  return `
    <div class="col">
      <article class="card auction-card h-100 bg-white" data-auction-id="${auction.id}" data-ends-at="${auction.endsAt ?? ''}" data-total-seconds="${totalSeconds}">
        <div class="auction-media">
          <img src="${imageUrl}" alt="${auction.title}" loading="lazy">
          <div class="auction-badges-top">
            <span class="badge ${timerBadgeClass} font-mono-tabular px-2 py-1" data-timer>
              <i class="bi bi-stopwatch me-1"></i>${isEnded ? 'FINALIZADA' : formatCountdown(remainingSeconds)}
            </span>
            <span class="badge bg-white text-primary-brand font-mono-tabular shadow-sm">
              LOT #${String(auction.id).padStart(3, '0')}
            </span>
          </div>
          ${snipingPill}
        </div>

        <div class="progress auction-progress" role="progressbar" aria-label="Tiempo restante">
          <div class="progress-bar ${progressBarClass}" style="width: ${progressPct}%"></div>
        </div>

        <div class="card-body d-flex flex-column gap-2 p-3">
          <div class="d-flex justify-content-between align-items-center small">
            <span class="text-uppercase fw-bold text-primary-brand">${categoryLabel}</span>
            <span class="text-secondary">
              <i class="bi bi-hammer me-1"></i><span data-bid-count>${auction.bidCount ?? 0}</span> pujas
            </span>
          </div>
          ${secondaryBadges}

          <h2 class="h6 fw-bold mb-0 text-truncate" title="${auction.title}">${auction.title}</h2>
          <p class="small text-secondary mb-1 text-truncate">${subtitle}</p>

          <div class="auction-price-box p-2 d-flex justify-content-between align-items-center mt-auto">
            <div>
              <div class="text-uppercase text-secondary" style="font-size: 0.7rem;">Puja actual</div>
              <div class="fs-5 fw-bold text-primary-brand font-mono-tabular" data-price>
                ${formatCurrency(currentPrice)}
              </div>
            </div>
            <div class="text-end">
              <div class="text-uppercase text-secondary" style="font-size: 0.7rem;">Último postor</div>
              <div class="small fw-semibold text-leader-crown text-truncate" style="max-width: 115px;">
                <i class="bi bi-trophy-fill me-1"></i>${leaderLabel}
              </div>
            </div>
          </div>

          ${quickBidsHtml}
        </div>

        <div class="card-footer bg-white border-top-0 pt-0 pb-3 px-3 d-flex justify-content-between align-items-center">
          <a href="/auction.html?id=${auction.id}" class="btn btn-primary btn-sm flex-grow-1 me-2">
            <i class="bi bi-broadcast me-1"></i>${isOwner ? 'Tu subasta · Ver sala' : 'Entrar a sala'}
          </a>
          <button type="button" class="btn btn-outline-secondary btn-sm" data-watchlist-btn data-auction-id="${auction.id}" aria-label="Guardar en favoritos">
            <i class="bi bi-heart"></i>
          </button>
        </div>
      </article>
    </div>
  `;
}
