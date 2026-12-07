// frontend/src/services/expenseService.js
import api from './api';

const expenseService = {
  create: async (data) => (await api.post('/expenses', data)).data,
  list: async (params) => (await api.get('/expenses', { params })).data,
  update: async (id, data) => (await api.patch(`/expenses/${id}`, data)).data,
  remove: async (id) => (await api.delete(`/expenses/${id}`)).data,
};

export default expenseService;