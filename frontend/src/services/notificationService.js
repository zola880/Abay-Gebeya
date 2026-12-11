// frontend/src/services/notificationService.js
import api from './api';

const notificationService = {
  list: async () => (await api.get('/notifications')).data,
  markRead: async (id) => (await api.patch(`/notifications/${id}/read`)).data,
  markAllRead: async () => (await api.patch('/notifications/read-all')).data,
};

export default notificationService;