// frontend/src/services/adminService.js
import api from './api';

const adminService = {
  getShops: async (status) => {
    const url = status ? `/admin/shops?status=${status}` : '/admin/shops';
    const response = await api.get(url);
    return response.data;
  },
  updateApproval: async (shopId, status, rejectionReason) => {
    const response = await api.patch(`/admin/shops/${shopId}/approval`, {
      status,
      rejectionReason,
    });
    return response.data;
  },
  getUsers: async () => {
    const response = await api.get('/admin/users');
    return response.data;
  },
};

export default adminService;