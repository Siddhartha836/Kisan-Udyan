import api from '../api';

export const mlService = {
  predictOutcomeGateway: (payload) => api.post('/ml-gateway/predict/', payload),
  recommendTrainingGateway: (payload) => api.post('/ml-gateway/recommend/', payload),
  getMetrics: () => api.get('http://127.0.0.1:8001/metrics/'),
};

export default mlService;
