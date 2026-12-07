// backend/routes/reportRoutes.js
const express = require('express');
const { getSummary } = require('../controllers/reportController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, restrictTo('shop_owner'));

router.get('/summary', getSummary);

module.exports = router;