import api from './api';

const authService = {
  // POST /api/auth/register
  register: async (fullName, email, password) => {
    const response = await api.post('/auth/register', { fullName, email, password });
    
    if (response.success && response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify({
        id: response.data._id,
        fullName: response.data.fullName,
        email: response.data.email,
        role: response.data.role
      }));
    }
    
    return response;
  },

  // POST /api/auth/login
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    
    if (response.success && response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify({
        id: response.data._id,
        fullName: response.data.fullName,
        email: response.data.email,
        role: response.data.role
      }));
    }
    
    return response;
  },

  // Clear session variables
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  // Retrieve cached user profile
  getCurrentUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  // Check login status
  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  }
};

export default authService;
