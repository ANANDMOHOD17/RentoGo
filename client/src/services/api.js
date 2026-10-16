import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Send HTTP-only cookies
  headers: {
    'Content-Type': 'application/json'
  }
});

// Attach bearer token if stored (as fallback when cookies are blocked across domains)
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('rentogo_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Return standard error envelope if available
    return Promise.reject(error);
  }
);

export default api;
