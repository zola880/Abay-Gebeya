// backend/controllers/orderController.js
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const Order = require('../models/Order');
const Shop = require('../models/Shop');
const { restoreStock } = require('../services/stockService');
const notificationService = require('../services/notificationService');

const shortId = (id) => String(id).substring(0, 8);

// @desc    Get orders for a specific shop
// @route   GET /api/orders/shop-orders
exports.getShopOrders = asyncHandler(async (req, res, next) => {
  const shop = await Shop.findOne({ owner: req.user.id });
  if (!shop) return next(new ApiError('Shop not found', 404));

  const filter = { shop: shop._id };
  if (req.query.status) filter.orderStatus = req.query.status;

  const orders = await Order.find(filter)
    .populate('customer', 'name phone email')
    .populate('checkout', 'deliveryAddress')
    .sort({ createdAt: -1 });

  res.status(200).json({ status: 'success', results: orders.length, data: { orders } });
});

// @desc    Accept an order
// @route   PATCH /api/orders/:id/accept
exports.acceptOrder = asyncHandler(async (req, res, next) => {
  const shop = await Shop.findOne({ owner: req.user.id });
  if (!shop) return next(new ApiError('Shop not found', 404));

  const order = await Order.findById(req.params.id);
  if (!order) return next(new ApiError('Order not found', 404));
  if (order.shop.toString() !== shop._id.toString()) {
    return next(new ApiError('Not authorized to manage this order', 403));
  }
  if (order.orderStatus !== 'pending_shop_approval') {
    return next(new ApiError(`Cannot accept order with status: ${order.orderStatus}`, 400));
  }

  order.orderStatus = 'accepted';
  await order.save();

  await notificationService.createNotification(
    order.customer,
    'order_update',
    'Order accepted',
    `${shop.name} accepted your order #${shortId(order._id)} and is preparing it.`
  );

  res.status(200).json({ status: 'success', data: { order } });
});

// @desc    Reject an order (restores stock)
// @route   PATCH /api/orders/:id/reject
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

  try {
    await restoreStock(order.items);
  } catch (error) {
    console.error('Failed to restore stock:', error);
  }

  order.orderStatus = 'rejected';
  order.rejectionReason = reason || 'No reason provided';
  await order.save();

  await notificationService.createNotification(
    order.customer,
    'order_update',
    'Order rejected',
    `${shop.name} could not fulfill order #${shortId(order._id)}. Reason: ${order.rejectionReason}.`
  );

  res.status(200).json({ status: 'success', data: { order } });
});

// @desc    Mark order as ready for pickup
// @route   PATCH /api/orders/:id/ready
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

  await notificationService.createNotification(
    order.customer,
    'order_update',
    'Order ready',
    `Your order #${shortId(order._id)} from ${shop.name} is ready for delivery.`
  );

  res.status(200).json({ status: 'success', data: { order } });
});