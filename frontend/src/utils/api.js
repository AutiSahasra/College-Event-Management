import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor – attach JWT
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('ems_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor – handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('ems_token');
      localStorage.removeItem('ems_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

// ──────────────────────────────────────────
// Auth
// ──────────────────────────────────────────
export const authAPI = {
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
};

// ──────────────────────────────────────────
// Events
// ──────────────────────────────────────────
export const eventsAPI = {
  getAll:        (params) => api.get('/events', { params }),
  getOne:        (id)     => api.get(`/events/${id}`),
  getLastUpdated: ()      => api.get('/events/last-updated'),   // ← polling endpoint
  getMyEvents:   ()       => api.get('/events/my-events'),
  create:        (data)   => api.post('/events', data),
  update:        (id, data) => api.put(`/events/${id}`, data),
  delete:        (id)     => api.delete(`/events/${id}`),
};

// ──────────────────────────────────────────
// Registrations
// ──────────────────────────────────────────
export const registrationsAPI = {
  register: (data) => api.post('/registrations', data),
  getMyRegistrations: () => api.get('/registrations/my-registrations'),
  getEventRegistrations: (eventId, params) => api.get(`/registrations/event/${eventId}`, { params }),
  cancel: (id) => api.delete(`/registrations/${id}`),
};

// ──────────────────────────────────────────
// Notifications
// ──────────────────────────────────────────
export const notificationsAPI = {
  send: (data) => api.post('/notifications', data),
  getAll: (params) => api.get('/notifications', { params }),
  markAsRead: (ids) => api.put('/notifications/read', { notificationIds: ids }),
  markAllAsRead: () => api.put('/notifications/read-all'),
};

// ──────────────────────────────────────────
// Admin
// ──────────────────────────────────────────
export const adminAPI = {
  getUsers: (params) => api.get('/admin/users', { params }),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  toggleUserStatus: (id) => api.put(`/admin/users/${id}/toggle-status`),
  getAnalytics: () => api.get('/admin/analytics'),
  getAllEvents: (params) => api.get('/admin/events', { params }),
};
