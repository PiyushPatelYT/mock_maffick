import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 12000,
});

export const publicApi = {
  getSiteBundle: () => api.get('/public/site-bundle'),
  register: (payload) => api.post('/public/register', payload),
};

export default api;
