const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const REQUEST_TIMEOUT_MS = 15000;

export function getAuthToken() {
  return (
    window.localStorage.getItem('expensex_token') ||
    window.sessionStorage.getItem('expensex_token')
  );
}

export function setAuthToken(token, rememberMe = true) {
  window.localStorage.removeItem('expensex_token');
  window.sessionStorage.removeItem('expensex_token');
  if (!token) return;
  if (rememberMe) {
    window.localStorage.setItem('expensex_token', token);
  } else {
    window.sessionStorage.setItem('expensex_token', token);
  }
}

export function clearAuthToken() {
  window.localStorage.removeItem('expensex_token');
  window.sessionStorage.removeItem('expensex_token');
}

export async function apiRequest(endpoint, options = {}) {
  const token = getAuthToken();
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  const config = {
    signal: options.signal || controller.signal,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    ...options,
  };

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, config);
  } catch (err) {
    window.clearTimeout(timeoutId);
    if (err?.name === 'AbortError') {
      throw new Error('Request timed out. Please check your connection and try again.');
    }
    throw new Error('Unable to reach the ExpenseX server. Ensure the backend is running.');
  }

  window.clearTimeout(timeoutId);

  let data = {};
  try {
    const text = await response.text();
    data = text ? JSON.parse(text) : {};
  } catch {
    data = {};
  }

  if (!response.ok) {
    if (
      response.status === 401 &&
      !endpoint.startsWith('/auth/login') &&
      !endpoint.startsWith('/auth/register')
    ) {
      clearAuthToken();
    }
    throw new Error(data.message || `API request failed (${response.status})`);
  }

  return data;
}

export { API_BASE_URL };
