// backend/routes/deliveryRoutes.js
const express = require('express');
const {
  addDeliveryEmployee,
  getDeliveryEmployees,
  requestPlatformDelivery,
  assignShopEmployee,
  getUnassignedDeliveries,
  assignPlatformCourier,
  createPlatformCourier,
  getPlatformCouriers,
  getAllDeliveries,
  getMyDeliveries,
  updateDeliveryStatus,
  getShopDeliveries,
  getDeliveryById,
} = require('../controllers/deliveryController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();
router.use(protect);

// Shop owner
router.post('/employees', restrictTo('shop_owner'), addDeliveryEmployee);
router.get('/employees', restrictTo('shop_owner'), getDeliveryEmployees);
router.post('/request-platform', restrictTo('shop_owner'), requestPlatformDelivery);
router.post('/assign-shop-employee', restrictTo('shop_owner'), assignShopEmployee);
router.get('/shop-deliveries', restrictTo('shop_owner'), getShopDeliveries);

// Admin
router.get('/unassigned', restrictTo('admin'), getUnassignedDeliveries);
router.post('/couriers', restrictTo('admin'), createPlatformCourier);
router.get('/couriers', restrictTo('admin'), getPlatformCouriers);
router.get('/all', restrictTo('admin'), getAllDeliveries);
router.post('/:id/assign-courier', restrictTo('admin'), assignPlatformCourier);

// Courier
router.get('/my-deliveries', restrictTo('delivery_employee'), getMyDeliveries);
router.patch('/:id/status', restrictTo('delivery_employee'), updateDeliveryStatus);

// Shared (authorization checked inside controller)
router.get('/:id', getDeliveryById);

module.exports = router;