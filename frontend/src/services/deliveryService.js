// frontend/src/services/deliveryService.js
import api from './api';

const deliveryService = {
  // Shop owner
  addEmployee: async (data) => (await api.post('/deliveries/employees', data)).data,
  getEmployees: async () => (await api.get('/deliveries/employees')).data,
  requestDelivery: async (data) => (await api.post('/deliveries/request', data)).data,
  getShopDeliveries: async () => (await api.get('/deliveries/shop')).data,
  // Admin
  getPending: async () => (await api.get('/deliveries/admin/pending')).data,
  assignCourier: async (id, courierId) => (await api.patch(`/deliveries/admin/${id}/assign`, { courierId })).data,
  createCourier: async (data) => (await api.post('/deliveries/admin/couriers', data)).data,
  getCouriers: async () => (await api.get('/deliveries/admin/couriers')).data,
  getAllDeliveries: async () => (await api.get('/deliveries/admin/all')).data,
  // Courier
  getMyDeliveries: async () => (await api.get('/courier/my-deliveries')).data,
  updateStatus: async (id, status, failureReason) => (await api.patch(`/courier/${id}/status`, { status, failureReason })).data,
  completeDelivery: async (id, otp) => (await api.post(`/courier/${id}/complete`, { otp })).data,
};

export default deliveryService;