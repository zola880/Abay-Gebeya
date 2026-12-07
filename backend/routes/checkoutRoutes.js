// backend/routes/checkoutRoutes.js
const express = require('express');
const { createCheckout, getMyCheckouts } = require('../controllers/checkoutController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.post('/', createCheckout);
router.get('/my-checkouts', getMyCheckouts);

module.exports = router;