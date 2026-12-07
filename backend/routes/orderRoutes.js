// backend/routes/orderRoutes.js
const express = require('express');
const {
  getShopOrders,
  acceptOrder,
  rejectOrder,
  markReady,
} = require('../controllers/orderController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

// Shop Owner Routes
router.get('/shop-orders', restrictTo('shop_owner'), getShopOrders);
router.patch('/:id/accept', restrictTo('shop_owner'), acceptOrder);
router.patch('/:id/reject', restrictTo('shop_owner'), rejectOrder);
router.patch('/:id/ready', restrictTo('shop_owner'), markReady);

module.exports = router;