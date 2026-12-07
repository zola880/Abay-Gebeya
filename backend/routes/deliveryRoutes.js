// backend/routes/deliveryRoutes.js
const express = require('express');
const {
  requestPlatformDelivery,
  assignShopEmployee,
  assignPlatformCourier,
  updateDeliveryStatus,
  getMyDeliveries,
  getShopDeliveries,
  getUnassignedDeliveries,
  getDeliveryById,
} = require('../controllers/deliveryController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();
router.use(protect);

// Shop Owner routes
router.post('/request-platform', restrictTo('shop_owner'), requestPlatformDelivery);
router.post('/assign-shop-employee', restrictTo('shop_owner'), assignShopEmployee);
router.get('/shop-deliveries', restrictTo('shop_owner'), getShopDeliveries);

// Admin routes
router.post('/:id/assign-courier', restrictTo('admin'), assignPlatformCourier);
router.get('/unassigned', restrictTo('admin'), getUnassignedDeliveries);

// Delivery Employee (Courier) routes
router.get('/my-deliveries', restrictTo('delivery_employee'), getMyDeliveries);
router.patch('/:id/status', restrictTo('delivery_employee'), updateDeliveryStatus);

// Shared route (access checked inside controller)
router.get('/:id', getDeliveryById);

module.exports = router;