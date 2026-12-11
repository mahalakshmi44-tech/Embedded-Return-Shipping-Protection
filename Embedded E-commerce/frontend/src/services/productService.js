import { apiRequest } from './apiClient';

export const productService = {
  listActive: (query = '') => {
    const trimmed = query.trim();
    const qs = trimmed ? `?q=${encodeURIComponent(trimmed)}` : '';
    return apiRequest(`/api/products${qs}`);
  },

  getById: (id) => apiRequest(`/api/products/${id}`),
};
