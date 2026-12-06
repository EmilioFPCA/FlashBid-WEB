import { apiFetch } from './api.js';

export const userService = {
  async getById(id) {
    return apiFetch(`/users/${id}`);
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
