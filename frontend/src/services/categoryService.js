import { apiRequest } from './api';

// Ready for Express /api/categories endpoints
export const categoryService = {
  getAll: () => apiRequest('/categories'),
  create: (payload) =>
    apiRequest('/categories', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id, payload) =>
    apiRequest(`/categories/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  remove: (id) => apiRequest(`/categories/${id}`, { method: 'DELETE' }),
};
