import { apiFetch } from './api.js';

export const userService = {
  async getAll() {
    const data = await apiFetch('/users');
    return Array.isArray(data) ? data : (data?.content ?? []);
  },

  async getById(id) {
    return apiFetch(`/users/${id}`);
  },

  async updateStatus(id, active) {
    return apiFetch(`/users/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ active }),
    });
  },

  async updateProfile(id, payload) {
    return apiFetch(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  async deposit(id, amount) {
    return apiFetch(`/users/${id}/deposit`, {
      method: 'POST',
      body: JSON.stringify({ amount }),
    });
  },

  async withdraw(id, amount) {
    return apiFetch(`/users/${id}/withdraw`, {
      method: 'POST',
      body: JSON.stringify({ amount }),
    });
  },
};
