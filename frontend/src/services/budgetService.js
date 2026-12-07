import { apiRequest } from './api';

export const budgetService = {
  getAll: () => apiRequest('/budgets'),
  upsert: (payload) =>
    apiRequest('/budgets', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id, payload) =>
    apiRequest(`/budgets/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  remove: (id) => apiRequest(`/budgets/${id}`, { method: 'DELETE' }),
};
