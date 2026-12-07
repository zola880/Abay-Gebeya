// frontend/src/services/checkoutService.js
import api from './api';

const checkoutService = {
  createCheckout: async (data) => {
    const response = await api.post('/checkout', data);
    return response.data;
  },
  getMyCheckouts: async () => {
    const response = await api.get('/checkout/my-checkouts');
    return response.data;
  },
};

export default checkoutService;