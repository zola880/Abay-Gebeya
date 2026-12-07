// backend/controllers/productController.js
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const Product = require('../models/Product');
const Shop = require('../models/Shop');

// @desc    Get all products (Public - for customers)
// @route   GET /api/products?category=id&shop=id&search=text
// @access  Public
exports.getProducts = asyncHandler(async (req, res, next) => {
  const { category, shop, search, sort, page = 1, limit = 12 } = req.query;
  
  const filter = { isAvailable: true, stock: { $gt: 0 } };
  
  if (category) filter.category = category;
  if (shop) filter.shop = shop;
  if (search) {
    filter.$text = { $search: search };
  }

  // Pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);
  
  // Sorting
  let sortOptions = { createdAt: -1 };
  if (sort === 'price_asc') sortOptions = { price: 1 };
  if (sort === 'price_desc') sortOptions = { price: -1 };
  if (sort === 'rating') sortOptions = { rating: -1 };

  const products = await Product.find(filter)
    .populate('shop', 'name logo rating')
    .populate('category', 'name')
    .sort(sortOptions)
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Product.countDocuments(filter);

  res.status(200).json({
    status: 'success',
    results: products.length,
    pagination: {
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
    },
    data: { products },
  });
});

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
exports.getProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.findById(req.params.id)
    .populate('shop', 'name logo rating address phone')
    .populate('category', 'name');

  if (!product) {
    return next(new ApiError('Product not found', 404));
  }

  res.status(200).json({
    status: 'success',
    data: { product },
  });
});

// @desc    Create product (Shop Owner only)
// @route   POST /api/products
// @access  Private (Shop Owner)
exports.createProduct = asyncHandler(async (req, res, next) => {
  // Verify shop ownership and approval
  const shop = await Shop.findOne({ owner: req.user.id });
  
  if (!shop) {
    return next(new ApiError('You must register a shop first.', 400));
  }
  if (shop.approvalStatus !== 'approved') {
    return next(new ApiError('Your shop is not approved yet.', 403));
  }

  const { name, description, category, price, stock, images, specifications } = req.body;

  if (!name || !description || !category || !price) {
    return next(new ApiError('Please provide name, description, category, and price.', 400));
  }

  const product = await Product.create({
    shop: shop._id,
    name,
    description,
    category,
    price,
    stock: stock || 0,
    images: images || [],
    specifications: specifications || {},
  });

  res.status(201).json({
    status: 'success',
    data: { product },
  });
});

// @desc    Update product (Shop Owner only)
// @route   PATCH /api/products/:id
// @access  Private (Shop Owner)
exports.updateProduct = asyncHandler(async (req, res, next) => {
  const shop = await Shop.findOne({ owner: req.user.id });
  if (!shop) return next(new ApiError('Shop not found', 404));

  let product = await Product.findById(req.params.id);
  if (!product) return next(new ApiError('Product not found', 404));

  // Ensure product belongs to this shop
  if (product.shop.toString() !== shop._id.toString()) {
    return next(new ApiError('Not authorized to update this product', 403));
  }

  product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    status: 'success',
    data: { product },
  });
});

// @desc    Delete product (Shop Owner only)
// @route   DELETE /api/products/:id
// @access  Private (Shop Owner)
exports.deleteProduct = asyncHandler(async (req, res, next) => {
  const shop = await Shop.findOne({ owner: req.user.id });
  if (!shop) return next(new ApiError('Shop not found', 404));

  const product = await Product.findById(req.params.id);
  if (!product) return next(new ApiError('Product not found', 404));

  if (product.shop.toString() !== shop._id.toString()) {
    return next(new ApiError('Not authorized to delete this product', 403));
  }

  await product.deleteOne();
  res.status(204).json({ status: 'success', data: null });
});

// @desc    Get my shop's products
// @route   GET /api/products/my-products
// @access  Private (Shop Owner)
exports.getMyProducts = asyncHandler(async (req, res, next) => {
  const shop = await Shop.findOne({ owner: req.user.id });
  if (!shop) return next(new ApiError('Shop not found', 404));

  const products = await Product.find({ shop: shop._id })
    .populate('category', 'name')
    .sort({ createdAt: -1 });

  res.status(200).json({
    status: 'success',
    results: products.length,
    data: { products },
  });
});