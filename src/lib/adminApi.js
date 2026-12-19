// Administrative API client. The session is an HttpOnly cookie; the CSRF
// token is stored locally because it is not a secret from the user and must
// survive reloads. Never store credentials here.
//
// SECURITY: localStorage is readable by any script on this origin. That is
// acceptable for the CSRF token only because it is not an authentication
// secret by itself; it would be unacceptable for the session token. XSS in
// the admin origin would still defeat CSRF protection, so treat output
// escaping as a security control.
const configuredBase = import.meta.env.VITE_API_URL?.trim();

// In development the local backend is the sensible default. In a production
// build there is no safe default: GitHub Pages cannot run the API, so an unset
// VITE_API_URL means administration is unavailable instead of pointing the
// visitor's browser at their own localhost.
const API_BASE =
  configuredBase || (import.meta.env.DEV ? 'http://localhost:3000' : '');

export const isAdminApiConfigured = Boolean(API_BASE);
const CSRF_KEY = 'mavuno_admin_csrf';

let csrfToken = localStorage.getItem(CSRF_KEY);

export function setCsrfToken(token) {
  csrfToken = token;
  if (token) localStorage.setItem(CSRF_KEY, token);
  else localStorage.removeItem(CSRF_KEY);
}

async function request(path, options = {}) {
  if (!API_BASE) {
    const error = new Error(
      'Administration is not available in this public preview. The storefront remains fully usable.'
    );
    error.code = 'API_NOT_CONFIGURED';
    throw error;
  }

  const headers = {
    ...(options.body ? { 'content-type': 'application/json' } : {}),
    ...(options.headers ?? {}),
  };

  const method = options.method ?? 'GET';
  if (method !== 'GET' && csrfToken) {
    headers['x-csrf-token'] = csrfToken;
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      credentials: 'include',
      ...options,
      method,
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    const error = new Error(
      'The administration service could not be reached. Check your connection and try again later.'
    );
    error.code = 'NETWORK_ERROR';
    throw error;
  }

  if (response.status === 204) return null;

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(
      data?.error?.message ??
        data?.detail ??
        data?.title ??
        `Request failed (${response.status})`
    );
    error.status = response.status;
    error.code = data?.error?.code ?? data?.code;
    error.details = data?.errors ?? [];
    throw error;
  }

  return data;
}

export const adminApi = {
  async login(email, password) {
    const data = await request('/api/v1/admin/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    setCsrfToken(data.data.csrfToken);
    return data.data;
  },
  async logout() {
    await request('/api/v1/admin/auth/logout', { method: 'POST' });
    setCsrfToken(null);
  },
  session() {
    return request('/api/v1/admin/auth/session');
  },
  listProducts(query = '') {
    return request(`/api/v1/admin/catalogue/products${query}`);
  },
  getProduct(id) {
    return request(
      `/api/v1/admin/catalogue/products/${encodeURIComponent(id)}`
    );
  },
  updateProduct(id, patch) {
    return request(
      `/api/v1/admin/catalogue/products/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: patch }
    );
  },
  setPublication(id, status) {
    return request(
      `/api/v1/admin/catalogue/products/${encodeURIComponent(id)}/publication`,
      { method: 'PATCH', body: { status } }
    );
  },
  listCategories() {
    return request('/api/v1/categories');
  },
};
