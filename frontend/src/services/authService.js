import { apiRequest } from './api';

export const authService = {
  login: (credentials) =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),

  register: (payload) =>
    apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getProfile: () => apiRequest('/auth/me'),

  updateProfile: (payload) =>
    apiRequest('/auth/me', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  updateMode: (userMode) =>
    apiRequest('/auth/mode', {
      method: 'PUT',
      body: JSON.stringify({ user_mode: userMode }),
    }),
};
