// frontend/src/services/wishlistService.js
import api from './api';

const wishlistService = {
  list: async () => (await api.get('/wishlist')).data,
  toggle: async (productId) => (await api.post('/wishlist/toggle', { productId })).data,
};

export default wishlistService;