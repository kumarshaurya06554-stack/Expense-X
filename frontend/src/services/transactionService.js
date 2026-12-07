import { apiRequest } from './api';

// Ready for Express /api/transactions endpoints
export const transactionService = {
  getAll: (params = '') => apiRequest(`/transactions${params ? `?${params}` : ''}`),
  create: (payload) =>
    apiRequest('/transactions', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id, payload) =>
    apiRequest(`/transactions/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  remove: (id) => apiRequest(`/transactions/${id}`, { method: 'DELETE' }),
};
