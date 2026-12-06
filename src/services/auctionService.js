import { apiFetch } from './api.js';

export const auctionService = {
  /**
   * Obtiene el listado de subastas desde la API.
   * Soporta tanto List<AuctionResponse> como Page<AuctionResponse>.
   */
  async getAuctions({ status = 'ACTIVE', categoryId = '', search = '' } = {}) {
    const params = new URLSearchParams();
    if (status) params.set('status', status);
    if (categoryId) params.set('categoryId', categoryId);
    if (search && search.trim()) params.set('search', search.trim());

    const qs = params.toString();
    const data = await apiFetch(`/auctions${qs ? `?${qs}` : ''}`);
    return Array.isArray(data) ? data : (data?.content ?? []);
  },

  async getAuctionById(id) {
    return apiFetch(`/auctions/${id}`);
  },

  async getBidsByAuction(id) {
    const data = await apiFetch(`/auctions/${id}/bids`);
    return Array.isArray(data) ? data : (data?.content ?? []);
  },

  async getCategories() {
    const data = await apiFetch('/categories');
    return Array.isArray(data) ? data : (data?.content ?? []);
  },

  async createAuction(payload) {
    return apiFetch('/auctions', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async publishAuction(id) {
    return apiFetch(`/auctions/${id}/publish`, {
      method: 'PATCH',
    });
  },

  async placeBid(auctionId, { bidderId, amount }) {
    return apiFetch(`/auctions/${auctionId}/bids`, {
      method: 'POST',
      body: JSON.stringify({ bidderId, amount }),
    });
  },

  async addToWatchlist(userId, auctionId) {
    return apiFetch(`/users/${userId}/watchlist/${auctionId}`, {
      method: 'POST',
    });
  },
};
