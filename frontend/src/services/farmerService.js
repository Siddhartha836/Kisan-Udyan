import api from '../api';

export const farmerService = {
  getFarmers: (params) => api.get('/farmers-v2/farmers-master/', { params }),
  registerFarmer: (data) => api.post('/farmers-v2/farmers-master/', data),
  getDigitalTwin: (id) => api.get(`/farmers/${id}/digital_twin/`),
  uploadDataset: (formData) => api.post('/farmers-v2/upload-dataset/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  commitImport: (records) => api.post('/farmers-v2/commit-import/', { records }),
  getLocationAnalytics: () => api.get('/farmers-v2/farmers-master/location_analytics/'),
};

export default farmerService;
