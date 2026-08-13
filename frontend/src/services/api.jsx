import axios from 'axios';

const API_URL = 'http://localhost:5112/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: (data) =>
    api.post('/auth/login', data),
  register: (data) =>
    api.post('/auth/register', data),
  me: () => api.get('/auth/me'),
  forgotPassword: (username) =>
    api.post('/auth/forgot-password', { username }),
  resetPassword: (token, newPassword) =>
    api.post('/auth/reset-password', { token, newPassword }),
};

export const appelOffreApi = {
  getAll: (statut) =>
    api.get('/appeloffre', { params: { statut } }),
  getById: (id) => api.get(`/appeloffre/${id}`),
  create: (data) => api.post('/appeloffre', data),
  update: (id, data) => api.put(`/appeloffre/${id}`, data),
  delete: (id) => api.delete(`/appeloffre/${id}`),
};

export const articleApi = {
  getAll: (appelOffreId) =>
    api.get('/article', { params: { appelOffreId } }),
  getById: (id) => api.get(`/article/${id}`),
  create: (data) => api.post('/article', data),
  update: (id, data) => api.put(`/article/${id}`, data),
  delete: (id) => api.delete(`/article/${id}`),
};

export const soumissionnaireApi = {
  getAll: () => api.get('/soumissionnaire'),
  getById: (id) => api.get(`/soumissionnaire/${id}`),
  create: (data) => api.post('/soumissionnaire', data),
  update: (id, data) => api.put(`/soumissionnaire/${id}`, data),
  delete: (id) => api.delete(`/soumissionnaire/${id}`),
};

export const offreApi = {
  getAll: (appelOffreId, soumissionnaireId) =>
    api.get('/offre', { params: { appelOffreId, soumissionnaireId } }),
  getById: (id) => api.get(`/offre/${id}`),
  create: (data) => api.post('/offre', data),
  update: (id, data) => api.put(`/offre/${id}`, data),
  delete: (id) => api.delete(`/offre/${id}`),
};

export const prixApi = {
  getAll: (offreId) =>
    api.get('/prix', { params: { offreId } }),
  create: (data) => api.post('/prix', data),
  update: (id, data) => api.put(`/prix/${id}`, data),
  delete: (id) => api.delete(`/prix/${id}`),
  reference: (appelOffreId) =>
    api.get(`/prix/reference/${appelOffreId}`),
  calculerReference: (appelOffreId) =>
    api.post(`/prix/reference/${appelOffreId}`),
  validerGagnant: (appelOffreId) =>
    api.post(`/prix/reference/${appelOffreId}/valider`),
};

export const acteEngagementApi = {
  getAll: () => api.get('/acteengagement'),
  getById: (id) => api.get(`/acteengagement/${id}`),
  create: (data) => api.post('/acteengagement', data),
  update: (id, data) => api.put(`/acteengagement/${id}`, data),
  delete: (id) => api.delete(`/acteengagement/${id}`),
};

export const userApi = {
  getAll: () => api.get('/user'),
  getById: (id) => api.get(`/user/${id}`),
  create: (data) => api.post('/user', data),
  update: (id, data) => api.put(`/user/${id}`, data),
  delete: (id) => api.delete(`/user/${id}`),
};

export const dashboardApi = {
  get: () => api.get('/dashboard'),
};

export default api;
