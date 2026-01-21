import axios from 'axios';

// Use environment variable for production, fallback to /api for local dev (uses Vite proxy)
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth APIs
export const authAPI = {
  login: (username, password) => 
    api.post('/auth/login', null, { params: { username, password } }),
  
  signup: (userData) => 
    api.post('/auth/signup', userData),
};

// Agreement APIs
export const agreementAPI = {
  getAll: () => 
    api.get('/agreements/'),
  
  getDashboardStats: () => 
    api.get('/agreements/dashboard'),
  
  create: (formData) => 
    api.post('/agreements/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  
  download: (id) => 
    api.get(`/agreements/${id}/download`, { responseType: 'blob' }),
  
  delete: (id) => 
    api.delete(`/agreements/${id}`),
};

export default api;
