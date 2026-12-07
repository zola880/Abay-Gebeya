// frontend/src/services/orderService.js
import api from './api';

const orderService = {
  getShopOrders: async (status) => {
    const url = status ? `/orders/shop-orders?status=${status}` : '/orders/shop-orders';
    const response = await api.get(url);
    return response.data;
  },
  acceptOrder: async (id) => {
    const response = await api.patch(`/orders/${id}/accept`);
    return response.data;
  },
  rejectOrder: async (id, reason) => {
    const response = await api.patch(`/orders/${id}/reject`, { reason });
    return response.data;
  },
  markReady: async (id) => {
    const response = await api.patch(`/orders/${id}/ready`);
    return response.data;
  },
};

export default orderService;