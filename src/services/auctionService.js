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

  async createCategory(payload) {
    return apiFetch('/categories', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async updateCategory(id, payload) {
    return apiFetch(`/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  async deleteCategory(id) {
    return apiFetch(`/categories/${id}`, {
      method: 'DELETE',
    });
  },

  async createAuction(payload) {
    return apiFetch('/auctions', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async updateAuction(id, payload) {
    return apiFetch(`/auctions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  async deleteAuction(id) {
    return apiFetch(`/auctions/${id}`, {
      method: 'DELETE',
    });
  },

  async publishAuction(id) {
    return apiFetch(`/auctions/${id}/publish`, {
      method: 'PATCH',
    });
  },

  async cancelAuction(id) {
    return apiFetch(`/auctions/${id}/cancel`, {
      method: 'PATCH',
    });
  },

  async placeBid(auctionId, { bidderId, amount }) {
    return apiFetch(`/auctions/${auctionId}/bids`, {
      method: 'POST',
      body: JSON.stringify({ bidderId, amount }),
    });
  },

  async getBidsByUser(userId) {
    const data = await apiFetch(`/users/${userId}/bids`);
    return Array.isArray(data) ? data : (data?.content ?? []);
  },

  async getAuctionsBySeller(userId, status = '') {
    const qs = status ? `?status=${encodeURIComponent(status)}` : '';
    const data = await apiFetch(`/users/${userId}/auctions${qs}`);
    return Array.isArray(data) ? data : (data?.content ?? []);
  },

  async getWatchlist(userId) {
    const data = await apiFetch(`/users/${userId}/watchlist`);
    return Array.isArray(data) ? data : (data?.content ?? []);
  },

  async addToWatchlist(userId, auctionId) {
    return apiFetch(`/users/${userId}/watchlist/${auctionId}`, {
      method: 'POST',
    });
  },

  async removeFromWatchlist(userId, auctionId) {
    return apiFetch(`/users/${userId}/watchlist/${auctionId}`, {
      method: 'DELETE',
    });
  },
};
