// backend/routes/wishlistRoutes.js
const express = require('express');
const { getWishlist, toggleProduct } = require('../controllers/wishlistController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();
router.use(protect);

router.get('/', getWishlist);
router.post('/toggle', toggleProduct);

module.exports = router;