// backend/controllers/courierController.js
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const Delivery = require('../models/Delivery');
const Order = require('../models/Order');
const Checkout = require('../models/Checkout');
const CourierEarning = require('../models/CourierEarning');
const otpService = require('../services/otpService');

// Legal status progression (delivered only via OTP endpoint)
const ALLOWED_TRANSITIONS = {
  assigned: ['accepted'],
  accepted: ['arrived_at_shop'],
  arrived_at_shop: ['picked_up'],
  picked_up: ['in_transit'],
  in_transit: ['arrived_at_customer', 'failed'],
  arrived_at_customer: ['failed'],
  failed: ['in_transit'],
};

// @desc    Courier sees deliveries assigned to them
// @route   GET /api/courier/my-deliveries
exports.getMyDeliveries = asyncHandler(async (req, res, next) => {
  const deliveries = await Delivery.find({ courier: req.user.id })
    .populate('shop', 'name address phone')
    .populate('order', 'orderStatus totalAmount items')
    .sort({ createdAt: -1 });

  res.status(200).json({ status: 'success', results: deliveries.length, data: { deliveries } });
});

// @desc    Courier/admin views one delivery
// @route   GET /api/courier/:id
exports.getDeliveryById = asyncHandler(async (req, res, next) => {
  const delivery = await Delivery.findById(req.params.id)
    .populate('shop', 'name address phone')
    .populate('order', 'orderStatus totalAmount items');

  if (!delivery) return next(new ApiError('Delivery not found', 404));

  const isCourier = delivery.courier?.toString() === req.user.id;
  const isAdmin = req.user.role === 'admin';
  if (!isCourier && !isAdmin) {
    return next(new ApiError('Not authorized to view this delivery', 403));
  }

  res.status(200).json({ status: 'success', data: { delivery } });
});

// @desc    Courier advances the delivery status
// @route   PATCH /api/courier/:id/status
exports.updateStatus = asyncHandler(async (req, res, next) => {
  const { status, failureReason } = req.body;

  const delivery = await Delivery.findById(req.params.id);
  if (!delivery) return next(new ApiError('Delivery not found', 404));
  if (delivery.courier?.toString() !== req.user.id) {
    return next(new ApiError('This delivery is not assigned to you', 403));
  }

  const allowed = ALLOWED_TRANSITIONS[delivery.status] || [];
  if (!allowed.includes(status)) {
    return next(new ApiError(`Cannot move from ${delivery.status} to ${status}`, 400));
  }

  delivery.status = status;
  if (status === 'failed') delivery.failureReason = failureReason || 'No reason provided';

  // Mirror key milestones onto the shop order
  if (status === 'picked_up' || status === 'in_transit') {
    await Order.findByIdAndUpdate(delivery.order, { orderStatus: 'in_transit' });
  }

  await delivery.save();
  res.status(200).json({ status: 'success', data: { delivery } });
});

// @desc    Courier completes delivery with customer OTP
// @route   POST /api/courier/:id/complete
exports.completeDelivery = asyncHandler(async (req, res, next) => {
  const { otp } = req.body;

  const delivery = await Delivery.findById(req.params.id);
  if (!delivery) return next(new ApiError('Delivery not found', 404));
  if (delivery.courier?.toString() !== req.user.id) {
    return next(new ApiError('This delivery is not assigned to you', 403));
  }
  if (delivery.status !== 'arrived_at_customer') {
    return next(new ApiError('Mark "Arrived at customer" before completing with OTP', 400));
  }

  const check = otpService.verifyOtp(delivery, otp);
  if (!check.ok) return next(new ApiError(check.message, 400));

  delivery.status = 'delivered';
  delivery.otpUsed = true;
  delivery.deliveredAt = new Date();

  // Record COD collection if applicable
  const checkout = await Checkout.findById(delivery.checkout);
  if (checkout.paymentMethod === 'cod') {
    delivery.codCollected = true;
    delivery.collectedBy = req.user.id;
  }
  await delivery.save();

  await Order.findByIdAndUpdate(delivery.order, { orderStatus: 'delivered' });

  // If every order under this checkout is delivered, COD payment is complete
  if (checkout.paymentMethod === 'cod') {
    const siblings = await Order.find({ checkout: checkout._id });
    const allDelivered = siblings.every((o) => o.orderStatus === 'delivered');
    if (allDelivered) {
      checkout.paymentStatus = 'paid';
      await checkout.save();
    }
  }

  // Record courier earning (platform couriers only)
  if (delivery.courierEarnings > 0) {
    await CourierEarning.create({
      courier: req.user.id,
      delivery: delivery._id,
      order: delivery.order,
      fee: delivery.fee,
      amount: delivery.courierEarnings,
    });
  }

  res.status(200).json({ status: 'success', message: 'Delivery completed and verified.', data: { delivery } });
});