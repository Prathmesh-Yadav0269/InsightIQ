import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true
});

// Interceptor to attach token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Response interceptor to handle auto-logout on 401
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response ? error.response.status : null;
    
    if (status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      const publicRoutes = ['/', '/login', '/register'];
      if (!publicRoutes.includes(window.location.pathname)) {
        window.location.href = '/login?expired=true';
      }
    }
    
    const data = error.response?.data;
    const validationMsg = Array.isArray(data?.errors) ? data.errors[0]?.message : null;
    const message =
      validationMsg ||
      data?.message ||
      (!error.response
        ? 'Cannot reach the server. Please verify the backend service and MongoDB are running.'
        : error.message) ||
      'API request failed';
    return Promise.reject(new Error(message));
  }
);

// Map old apiRequest to Axios requests to preserve codebase compatibility
export const apiRequest = async (endpoint, options = {}) => {
  const method = (options.method || 'GET').toUpperCase();
  
  // Parse body if it is JSON string
  let data = options.body;
  if (typeof data === 'string') {
    try {
      data = JSON.parse(data);
    } catch {
      // Keep string if not parseable
    }
  }

  const config = {
    method,
    url: endpoint,
    data,
    headers: options.headers || {}
  };

  return await api(config);
};

export default api;
