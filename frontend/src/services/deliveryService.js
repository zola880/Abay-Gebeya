// frontend/src/services/deliveryService.js
import api from './api';

const deliveryService = {
  // Shop owner
  addEmployee: async (data) => (await api.post('/deliveries/employees', data)).data,
  getEmployees: async () => (await api.get('/deliveries/employees')).data,
  requestDelivery: async ({ orderId, method, employeeId }) => {
    if (method === 'shop_managed') {
      return (await api.post('/deliveries/assign-shop-employee', { orderId, employeeId })).data;
    }
    return (await api.post('/deliveries/request-platform', { orderId })).data;
  },
  getShopDeliveries: async () => (await api.get('/deliveries/shop-deliveries')).data,

  // Admin
  getPending: async () => (await api.get('/deliveries/unassigned')).data,
  assignCourier: async (id, courierId) => (await api.post(`/deliveries/${id}/assign-courier`, { courierId })).data,
  createCourier: async (data) => (await api.post('/deliveries/couriers', data)).data,
  getCouriers: async () => (await api.get('/deliveries/couriers')).data,
  getAllDeliveries: async () => (await api.get('/deliveries/all')).data,

  // Courier
  getMyDeliveries: async () => (await api.get('/deliveries/my-deliveries')).data,
  updateStatus: async (id, status, failureReason) =>
    (await api.patch(`/deliveries/${id}/status`, { status, failureReason })).data,
  completeDelivery: async (id, otp) =>
    (await api.patch(`/deliveries/${id}/status`, { status: 'delivered', otp })).data,
};

export default deliveryService;