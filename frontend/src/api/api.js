import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

// Create axios instance with base URL
const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
};

// Expo API
export const expoAPI = {
  getAllExpos: () => api.get('/expos'),
  createExpo: (expoData) => api.post('/expos', expoData),
  updateExpo: (id, expoData) => api.put(`/expos/${id}`, expoData),
  deleteExpo: (id) => api.delete(`/expos/${id}`),
};

// Exhibitor API
export const exhibitorAPI = {
  register: (exhibitorData) => api.post('/exhibitors/register', exhibitorData),
  getAll: () => api.get('/exhibitors'),
  approve: (id) => api.put(`/exhibitors/approve/${id}`),
  update: (id, exhibitorData) => api.put(`/exhibitors/${id}`, exhibitorData),
};

// Attendee API
export const attendeeAPI = {
  getEvents: () => api.get('/attendees/events'),
  registerForEvent: (eventData) => api.post('/attendees/registerEvent', eventData),
  bookmarkSession: (sessionData) => api.post('/attendees/bookmarkSession', sessionData),
  searchEvents: (query) => api.get(`/attendees/search/events?query=${query}`),
  searchExhibitors: (query) => api.get(`/attendees/search/exhibitors?query=${query}`),
  getProfile: () => api.get('/attendees/profile'),
};

// Analytics API
export const analyticsAPI = {
  getAttendeeReport: () => api.get('/analytics/reports/attendees'),
  getExhibitorReport: () => api.get('/analytics/reports/exhibitors'),
  getSessionReport: () => api.get('/analytics/reports/sessions'),
};

// User API
export const userAPI = {
  getAllUsers: () => api.get('/users'),
  updateUserRole: (id, roleData) => api.put(`/users/${id}/role`, roleData),
  deleteUser: (id) => api.delete(`/users/${id}`),
};

// Public API (no authentication required)
export const publicAPI = {
  getStats: () => axios.get(`${API_BASE_URL}/public/stats`),
  getUpcomingEvents: () => axios.get(`${API_BASE_URL}/public/upcoming-events`),
};

// Health check
export const healthAPI = {
  check: () => api.get('/health'),
};

export default api;