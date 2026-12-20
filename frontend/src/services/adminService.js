import { apiRequest } from './apiClient';

function buildQuery(params) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value));
    }
  });
  const qs = search.toString();
  return qs ? `?${qs}` : '';
}

export const adminService = {
  getSummary: () => apiRequest('/api/admin/summary'),

  // Products
  listProducts: (params = {}) => apiRequest(`/api/admin/products${buildQuery(params)}`),
  createProduct: (payload) =>
    apiRequest('/api/admin/products', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateProduct: (id, payload) =>
    apiRequest(`/api/admin/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  updateProductStatus: (id, active) =>
    apiRequest(`/api/admin/products/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ active }),
    }),

  // Orders
  listOrders: (params = {}) => apiRequest(`/api/admin/orders${buildQuery(params)}`),
  getOrderDetail: (id) => apiRequest(`/api/admin/orders/${id}`),

  // Protection Records & Config
  listProtections: (params = {}) => apiRequest(`/api/admin/protections${buildQuery(params)}`),
  getProtectionConfig: () => apiRequest('/api/admin/protection-config'),
  updateProtectionConfig: (payload) =>
    apiRequest('/api/admin/protection-config', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  // Claims Queue & Review
  listClaims: (params = {}) => apiRequest(`/api/admin/claims${buildQuery(params)}`),
  getClaimDetail: (id) => apiRequest(`/api/admin/claims/${id}`),
  decideClaim: (id, payload) =>
    apiRequest(`/api/admin/claims/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
};
