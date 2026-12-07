// frontend/src/services/shopService.js
import api from './api';

const shopService = {
  createShop: async (shopData) => {
    const response = await api.post('/shops', shopData);
    return response.data;
  },
  getMyShop: async () => {
    const response = await api.get('/shops/my-shop');
    return response.data;
  },
  updateMyShop: async (shopData) => {
    const response = await api.patch('/shops/my-shop', shopData);
    return response.data;
  },
  getApprovedShops: async () => {
    const response = await api.get('/shops');
    return response.data;
  },
  getShopById: async (id) => {
    const response = await api.get(`/shops/${id}`);
    return response.data;
  },
};

export default shopService;