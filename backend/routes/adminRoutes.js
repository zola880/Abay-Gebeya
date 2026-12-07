// backend/routes/adminRoutes.js
const express = require('express');
const {
  getAllShops,
  updateShopApproval,
  getAllUsers,
} = require('../controllers/adminController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();

// Protect all admin routes and restrict to 'admin' role
router.use(protect);
router.use(restrictTo('admin'));

router.get('/shops', getAllShops);
router.patch('/shops/:id/approval', updateShopApproval);
router.get('/users', getAllUsers);

module.exports = router;