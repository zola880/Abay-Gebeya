// backend/routes/shopRoutes.js
const express = require('express');
const {
  createShop,
  getMyShop,
  updateMyShop,
  getApprovedShops,
  getShopById,
} = require('../controllers/shopController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();

// Public browsing
router.get('/', getApprovedShops);

// Protected owner routes (declared BEFORE /:id)
router.get('/my-shop', protect, getMyShop);
router.patch('/my-shop', protect, updateMyShop);
router.post('/', protect, restrictTo('shop_owner'), createShop);

// Public single shop (declared LAST)
router.get('/:id', getShopById);

module.exports = router;