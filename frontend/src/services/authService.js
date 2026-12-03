import api from '../api';

export const authService = {
  login: (credentials) => api.post('/accounts/login/', credentials),
  register: (userData) => api.post('/accounts/register/', userData),
  getProfile: () => api.get('/accounts/profile/'),
  updateProfile: (data) => api.put('/accounts/profile/', data),
  changePassword: (data) => api.post('/accounts/change-password/', data),
};

export default authService;
