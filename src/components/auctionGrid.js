/**
 * Lógica reutilizable para cualquier rejilla de tarjetas de subastas
 * (Catálogo, Watchlist y Dashboard): cronómetros en vivo, pujas rápidas y favoritos.
 */

import { auctionService } from '../services/auctionService.js';
import { auth } from '../state/auth.js';
import { formatCountdown, formatCurrency } from '../utils/formatters.js';
import {
  FlashSwal,
  showAuthRequiredAlert,
  showErrorAlert,
  showInfoToast,
  showSuccessToast,
} from '../utils/alerts.js';

/**
 * Actualiza cada segundo el cronómetro y la barra de progreso de todas las tarjetas
 * dentro del contenedor indicado.
 * @param {string} containerSelector
 * @returns {number} intervalId
 */
export function startCardCountdowns(containerSelector) {
  return setInterval(() => {
    document.querySelectorAll(`${containerSelector} article[data-auction-id]`).forEach((card) => {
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

/**
 * Maneja los clics en botones de puja rápida y corazón de Watchlist sobre una rejilla de tarjetas.
 */
export async function handleAuctionCardClick({
  event,
  getAuctionById,
  onBidSuccess,
  watchlistMode = 'add', // 'add' | 'remove'
  onWatchlistRemoved,
}) {
  const bidBtn = event.target.closest('[data-quick-bid]');
  if (bidBtn) {
    if (!auth.isLoggedIn) {
      showAuthRequiredAlert();
      return true;
    }

    const auctionId = Number(bidBtn.dataset.auctionId);
    const amount = Number(bidBtn.dataset.bidAmount);
    const auction = getAuctionById?.(auctionId);
    const isLeading = Boolean(
      auction &&
        (auction.winnerUsername
          ? auction.winnerUsername === auth.user?.username
          : auction.winnerId != null && Number(auction.winnerId) === Number(auth.user?.id))
    );

    if (isLeading) {
      const res = await FlashSwal.fire({
        icon: 'warning',
        title: 'Ya vas ganando esta subasta',
        text: `¿Seguro que quieres subir tu propia puja a ${formatCurrency(amount)}?`,
        showCancelButton: true,
        confirmButtonText: 'Sí, pujar',
        cancelButtonText: 'Cancelar',
      });
      if (!res.isConfirmed) return true;
    }

    bidBtn.disabled = true;
    try {
      await auctionService.placeBid(auctionId, {
        bidderId: auth.user.id,
        amount,
      });
      showSuccessToast(`Puja de ${formatCurrency(amount)} registrada`);
      await onBidSuccess?.(auctionId);
    } catch (err) {
      showErrorAlert('No se pudo realizar la puja', err.message);
    } finally {
      bidBtn.disabled = false;
    }
    return true;
  }

  const watchBtn = event.target.closest('[data-watchlist-btn]');
  if (watchBtn) {
    if (!auth.isLoggedIn) {
      showAuthRequiredAlert();
      return true;
    }

    const auctionId = Number(watchBtn.dataset.auctionId);
    if (watchlistMode === 'remove') {
      try {
        await auctionService.removeFromWatchlist(auth.user.id, auctionId);
        showInfoToast('Quitada de tu Watchlist');
        onWatchlistRemoved?.(auctionId);
      } catch (err) {
        showErrorAlert('No se pudo quitar de Watchlist', err.message);
      }
      return true;
    }

    try {
      await auctionService.addToWatchlist(auth.user.id, auctionId);
      watchBtn.classList.remove('btn-outline-secondary');
      watchBtn.classList.add('btn-danger');
      watchBtn.innerHTML = '<i class="bi bi-heart-fill"></i>';
      showSuccessToast('Añadida a tu Watchlist');
    } catch (err) {
      const rawMsg = err?.message || '';
      const friendlyMsg = /SCHEDULED|ACTIVE|DRAFT|ENDED/i.test(rawMsg)
        ? 'Esta subasta ya ha finalizado o no está disponible para seguirla.'
        : rawMsg || 'No se pudo guardar esta subasta en tu lista de seguimiento.';
      showErrorAlert('No se pudo añadir a tu Watchlist', friendlyMsg);
    }
    return true;
  }

  return false;
}
