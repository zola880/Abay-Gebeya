// frontend/src/services/reportService.js
import api from './api';

const reportService = {
  summary: async (params) => (await api.get('/reports/summary', { params })).data,
};

export default reportService;