import { apiFetchBlob, apiRequest } from './apiClient';

export const customerService = {
  getProtectionQuote: (payload) =>
    apiRequest('/api/protection/quote', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  createOrder: (payload) =>
    apiRequest('/api/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  listMyOrders: () => apiRequest('/api/orders/my-orders'),
  getOrderDetail: (orderId) => apiRequest(`/api/orders/${orderId}`),

  submitClaim: ({ orderId, reason, description, evidenceFile }) => {
    const formData = new FormData();
    formData.append('orderId', String(orderId));
    formData.append('reason', reason);
    formData.append('description', description);
    if (evidenceFile) {
      formData.append('evidence', evidenceFile);
    }
    return apiRequest('/api/claims', {
      method: 'POST',
      body: formData,
    });
  },

  listMyClaims: () => apiRequest('/api/claims/my-claims'),
  getClaimDetail: (claimId) => apiRequest(`/api/claims/${claimId}`),
  fetchEvidenceBlob: (claimId) => apiFetchBlob(`/api/claims/${claimId}/evidence`),
};
