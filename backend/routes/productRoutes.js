// backend/routes/productRoutes.js
const express = require('express');
const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getMyProducts,
} = require('../controllers/productController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();

// Public routes
router.get('/', getProducts);
router.get('/:id', getProduct);

// Protected routes
router.use(protect);
router.get('/my-products', getMyProducts);
router.post('/', restrictTo('shop_owner'), createProduct);
router.patch('/:id', restrictTo('shop_owner'), updateProduct);
router.delete('/:id', restrictTo('shop_owner'), deleteProduct);

module.exports = router;