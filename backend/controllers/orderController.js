// backend/controllers/orderController.js
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const Order = require('../models/Order');
const Shop = require('../models/Shop');
const { restoreStock } = require('../services/stockService');

// @desc    Get orders for a specific shop
// @route   GET /api/orders/shop-orders
// @access  Private (Shop Owner)
exports.getShopOrders = asyncHandler(async (req, res, next) => {
  const shop = await Shop.findOne({ owner: req.user.id });
  if (!shop) return next(new ApiError('Shop not found', 404));

  // Allow filtering by status
  const filter = { shop: shop._id };
  if (req.query.status) {
    filter.orderStatus = req.query.status;
  }

  const orders = await Order.find(filter)
    .populate('customer', 'name phone email')
    .populate('checkout', 'deliveryAddress')
    .sort({ createdAt: -1 });

  res.status(200).json({
    status: 'success',
    results: orders.length,
    data: { orders },
  });
});

// @desc    Accept an order
// @route   PATCH /api/orders/:id/accept
// @access  Private (Shop Owner)
exports.acceptOrder = asyncHandler(async (req, res, next) => {
  const shop = await Shop.findOne({ owner: req.user.id });
  if (!shop) return next(new ApiError('Shop not found', 404));

  const order = await Order.findById(req.params.id);
  if (!order) return next(new ApiError('Order not found', 404));

  // Verify ownership
  if (order.shop.toString() !== shop._id.toString()) {
    return next(new ApiError('Not authorized to manage this order', 403));
  }

  // Only pending orders can be accepted
  if (order.orderStatus !== 'pending_shop_approval') {
    return next(new ApiError(`Cannot accept order with status: ${order.orderStatus}`, 400));
  }

  order.orderStatus = 'accepted';
  await order.save();

  res.status(200).json({
    status: 'success',
    data: { order },
  });
});

// @desc    Reject an order
// @route   PATCH /api/orders/:id/reject
// @access  Private (Shop Owner)
exports.rejectOrder = asyncHandler(async (req, res, next) => {
  const shop = await Shop.findOne({ owner: req.user.id });
  if (!shop) return next(new ApiError('Shop not found', 404));

  const order = await Order.findById(req.params.id);
  if (!order) return next(new ApiError('Order not found', 404));

  if (order.shop.toString() !== shop._id.toString()) {
    return next(new ApiError('Not authorized to manage this order', 403));
  }

  if (order.orderStatus !== 'pending_shop_approval') {
    return next(new ApiError(`Cannot reject order with status: ${order.orderStatus}`, 400));
  }

  const { reason } = req.body;

  // CRITICAL: Restore stock because the shop rejected the order
  try {
    await restoreStock(order.items);
  } catch (error) {
    console.error('Failed to restore stock:', error);
    // Continue anyway, but log it. In production, this might need a transaction.
  }

  order.orderStatus = 'rejected';
  order.rejectionReason = reason || 'No reason provided';
  await order.save();

  res.status(200).json({
    status: 'success',
    data: { order },
  });
});

// @desc    Mark order as ready for pickup
// @route   PATCH /api/orders/:id/ready
// @access  Private (Shop Owner)
exports.markReady = asyncHandler(async (req, res, next) => {
  const shop = await Shop.findOne({ owner: req.user.id });
  if (!shop) return next(new ApiError('Shop not found', 404));

  const order = await Order.findById(req.params.id);
  if (!order) return next(new ApiError('Order not found', 404));

  if (order.shop.toString() !== shop._id.toString()) {
    return next(new ApiError('Not authorized', 403));
  }

  if (order.orderStatus !== 'accepted') {
    return next(new ApiError('Order must be accepted first', 400));
  }

  order.orderStatus = 'ready_for_pickup';
  await order.save();

  res.status(200).json({
    status: 'success',
    data: { order },
  });
});