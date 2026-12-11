// frontend/src/services/aiService.js
import api from './api';

const aiService = {
  ask: async (question) => (await api.post('/ai/ask', { question })).data,
  overview: async () => (await api.get('/ai/overview')).data,
};

export default aiService;