import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 12000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('maffick_admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const publicApi = {
  getSiteBundle: () => api.get('/public/site-bundle'),
  getEvents: (params) => api.get('/public/events', { params }),
  register: (payload) => api.post('/public/register', payload),
};

export const adminApi = {
  login: (payload) => api.post('/admin/login', payload),
  getStats: () => api.get('/admin/stats'),
  purgeCache: () => api.post('/admin/cache/purge'),
  getSections: () => api.get('/admin/sections'),
  updateSection: (key, payload) => api.put(`/admin/sections/${key}`, payload),
  listMedia: () => api.get('/admin/media'),
  uploadMedia: (file) => {
    const fd = new FormData();
    fd.append('image', file);
    return api.post('/admin/media/upload', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  createHouse: (payload) => api.post('/admin/houses', payload),
  updateHouse: (id, payload) => api.put(`/admin/houses/${id}`, payload),
  deleteHouse: (id) => api.delete(`/admin/houses/${id}`),
  createEvent: (payload) => api.post('/admin/events', payload),
  updateEvent: (id, payload) => api.put(`/admin/events/${id}`, payload),
  deleteEvent: (id) => api.delete(`/admin/events/${id}`),
  updateScheduleDay: (id, payload) => api.put(`/admin/schedule/${id}`, payload),
  getAnnouncements: () => api.get('/admin/announcements'),
  createAnnouncement: (payload) => api.post('/admin/announcements', payload),
  updateAnnouncement: (id, payload) => api.put(`/admin/announcements/${id}`, payload),
  deleteAnnouncement: (id) => api.delete(`/admin/announcements/${id}`),
  getRegistrations: () => api.get('/admin/registrations'),
  updateRegistrationStatus: (id, status) => api.patch(`/admin/registrations/${id}`, { status }),
};

export default api;
