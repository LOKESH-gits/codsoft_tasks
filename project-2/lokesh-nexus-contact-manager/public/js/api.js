/**
 * Thin fetch wrapper around the Nexus Contact Manager REST API.
 * Handles the auth token, JSON parsing, and consistent error shapes.
 */
const API_BASE = '/api';

const NexusAPI = (() => {
  const getToken = () => localStorage.getItem('nexus_token');
  const setToken = (token) => localStorage.setItem('nexus_token', token);
  const clearToken = () => localStorage.removeItem('nexus_token');

  const request = async (path, { method = 'GET', body, auth = true } = {}) => {
    const headers = { 'Content-Type': 'application/json' };
    if (auth) {
      const token = getToken();
      if (token) headers.Authorization = `Bearer ${token}`;
    }

    let res;
    try {
      res = await fetch(`${API_BASE}${path}`, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
    } catch (networkErr) {
      const err = new Error('Unable to reach the server. Check your connection.');
      err.network = true;
      throw err;
    }

    let payload = null;
    try {
      payload = await res.json();
    } catch (_e) {
      payload = null;
    }

    if (!res.ok) {
      const message = payload?.message || `Request failed with status ${res.status}`;
      const err = new Error(message);
      err.status = res.status;
      err.errorCode = payload?.errorCode;
      err.errors = payload?.errors;
      throw err;
    }

    return payload;
  };

  return {
    getToken,
    setToken,
    clearToken,
    isAuthenticated: () => Boolean(getToken()),

    register: (data) => request('/auth/register', { method: 'POST', body: data, auth: false }),
    login: (data) => request('/auth/login', { method: 'POST', body: data, auth: false }),
    me: () => request('/auth/me'),
    logout: () => request('/auth/logout', { method: 'POST' }),

    listContacts: (query = '') => request(`/contacts${query}`),
    searchContacts: (query) => request(`/contacts/search${query}`),
    getContact: (id) => request(`/contacts/${id}`),
    createContact: (data) => request('/contacts', { method: 'POST', body: data }),
    updateContact: (id, data) => request(`/contacts/${id}`, { method: 'PATCH', body: data }),
    deleteContact: (id) => request(`/contacts/${id}`, { method: 'DELETE' }),
    toggleFavorite: (id) => request(`/contacts/${id}/favorite`, { method: 'PATCH' }),
    archiveContact: (id) => request(`/contacts/${id}/archive`, { method: 'PATCH' }),
    restoreContact: (id) => request(`/contacts/${id}/restore`, { method: 'PATCH' }),

    dashboardStats: () => request('/dashboard/stats'),
    health: () => request('/health', { auth: false }),
  };
})();
