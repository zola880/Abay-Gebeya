// backend/routes/courierRoutes.js
const express = require('express');
const {
  getMyDeliveries,
  getDeliveryById,
  updateStatus,
  completeDelivery,
} = require('../controllers/courierController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/my-deliveries', restrictTo('delivery_employee'), getMyDeliveries);
router.patch('/:id/status', restrictTo('delivery_employee'), updateStatus);
router.post('/:id/complete', restrictTo('delivery_employee'), completeDelivery);
router.get('/:id', getDeliveryById);

module.exports = router;