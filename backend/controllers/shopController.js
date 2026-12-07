// backend/controllers/shopController.js
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const Shop = require('../models/Shop');
const Product = require('../models/Product');

// @desc    Get all APPROVED shops (Public)
// @route   GET /api/shops
// @access  Public
exports.getApprovedShops = asyncHandler(async (req, res, next) => {
  const shops = await Shop.find({ approvalStatus: 'approved' });

  // Attach live product counts per shop
  const counts = await Product.aggregate([
    { $match: { isAvailable: true } },
    { $group: { _id: '$shop', count: { $sum: 1 } } },
  ]);
  const countMap = {};
  counts.forEach((c) => { countMap[c._id.toString()] = c.count; });

  const shopsWithCounts = shops.map((s) => ({
    ...s.toObject(),
    productCount: countMap[s._id.toString()] || 0,
  }));

  res.status(200).json({
    status: 'success',
    results: shopsWithCounts.length,
    data: { shops: shopsWithCounts },
  });
});

// @desc    Get single approved shop + its available products (Public)
// @route   GET /api/shops/:id
// @access  Public
exports.getShopById = asyncHandler(async (req, res, next) => {
  const shop = await Shop.findById(req.params.id);

  if (!shop || shop.approvalStatus !== 'approved') {
    return next(new ApiError('Shop not found or not available', 404));
  }

  const products = await Product.find({ shop: shop._id, isAvailable: true })
    .populate('category', 'name');

  res.status(200).json({
    status: 'success',
    data: { shop, products },
  });
});

// @desc    Create a new shop (Shop Owner only)
// @route   POST /api/shops
// @access  Private (Shop Owner)
exports.createShop = asyncHandler(async (req, res, next) => {
  const existingShop = await Shop.findOne({ owner: req.user.id });
  if (existingShop) {
    return next(new ApiError('You already have a registered shop.', 400));
  }

  const { name, description, category, phone, email, address, location } = req.body;

  if (!name || !description || !category || !phone || !address || !location) {
    return next(new ApiError('Please provide all required shop details.', 400));
  }

  if (!Array.isArray(location.coordinates) || location.coordinates.length !== 2) {
    return next(new ApiError('Invalid location coordinates format.', 400));
  }

  const shop = await Shop.create({
    owner: req.user.id,
    name,
    description,
    category,
    phone,
    email: email || req.user.email,
    address,
    location: { type: 'Point', coordinates: location.coordinates },
    approvalStatus: 'pending',
  });

  res.status(201).json({ status: 'success', data: { shop } });
});

// @desc    Get my shop (Shop Owner only)
// @route   GET /api/shops/my-shop
// @access  Private (Shop Owner)
exports.getMyShop = asyncHandler(async (req, res, next) => {
  const shop = await Shop.findOne({ owner: req.user.id });
  if (!shop) return next(new ApiError('No shop found for this account.', 404));
  res.status(200).json({ status: 'success', data: { shop } });
});

// @desc    Update shop details (Shop Owner only)
// @route   PATCH /api/shops/my-shop
// @access  Private (Shop Owner)
exports.updateMyShop = asyncHandler(async (req, res, next) => {
  let shop = await Shop.findOne({ owner: req.user.id });
  if (!shop) return next(new ApiError('No shop found for this account.', 404));

  const updates = req.body;
  delete updates.approvalStatus;
  delete updates.owner;

  shop = await Shop.findByIdAndUpdate(shop._id, updates, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({ status: 'success', data: { shop } });
});