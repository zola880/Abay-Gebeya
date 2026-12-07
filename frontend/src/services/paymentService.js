// frontend/src/services/paymentService.js
import api from './api';

const paymentService = {
  initialize: async (checkoutId) => {
    const response = await api.post('/payments/initialize', { checkoutId });
    return response.data;
  },
  verify: async (txRef) => {
    const response = await api.get(`/payments/verify/${txRef}`);
    return response.data;
  }
};

export default paymentService;