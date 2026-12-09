import { apiFetch } from './api.js';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const uploadService = {
  validateImage(file) {
    if (!file) {
      throw new Error('No se ha seleccionado ninguna imagen.');
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      throw new Error('Formato no permitido. Sube una imagen JPG, PNG, WEBP o GIF.');
    }
    if (file.size > MAX_SIZE_BYTES) {
      throw new Error('La imagen supera el tamaño máximo de 5 MB.');
    }
  },

  async uploadImage(file) {
    this.validateImage(file);
    const formData = new FormData();
    formData.append('file', file);
    return apiFetch('/uploads', {
      method: 'POST',
      body: formData,
    });
  },
};
