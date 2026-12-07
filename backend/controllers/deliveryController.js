// backend/controllers/deliveryController.js
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const Delivery = require('../models/Delivery');
const Order = require('../models/Order');
const Checkout = require('../models/Checkout');
const Shop = require('../models/Shop');
const User = require('../models/User');
const Notification = require('../models/Notification');
const CourierEarning = require('../models/CourierEarning');
const otpService = require('../services/otpService');
const deliveryFeeService = require('../services/deliveryFeeService');

const TRANSITIONS = {
  pending_assignment: ['assigned', 'cancelled'],
  assigned: ['accepted', 'cancelled'],
  accepted: ['arrived_at_shop', 'failed'],
  arrived_at_shop: ['picked_up', 'failed'],
  picked_up: ['in_transit', 'failed'],
  in_transit: ['arrived_at_customer', 'failed'],
  arrived_at_customer: ['delivered', 'failed'],
};

const issueOtp = async (delivery) => {
  const { code, expiresAt } = otpService.generateOtp();
  delivery.otpCode = code;
  delivery.otpExpiresAt = expiresAt;
  delivery.otpUsed = false;
  delivery.otpAttempts = 0;
  await delivery.save();

  await Notification.create({
    recipient: delivery.customer,
    type: 'delivery_otp',
    title: 'Delivery Verification Code',
    message: `Your ABAY GEBEYA delivery OTP is ${code}. Share it with the courier only when you physically receive your package.`,
  });
  return code;
};

// ---------- Shop owner: delivery employees ----------

// @desc    Shop owner registers one of their own delivery employees
// @route   POST /api/deliveries/employees
exports.addDeliveryEmployee = asyncHandler(async (req, res, next) => {
  const shop = await Shop.findOne({ owner: req.user.id });
  if (!shop) return next(new ApiError('Shop not found', 404));

  const { name, email, phone, password } = req.body;
  if (!name || !email || !password) {
    return next(new ApiError('Name, email and password are required', 400));
  }
  const exists = await User.findOne({ email });
  if (exists) return next(new ApiError('A user with this email already exists', 400));

  const employee = await User.create({
    name, email, phone, password,
    role: 'delivery_employee',
    employerShop: shop._id,
  });
  employee.password = undefined;

  res.status(201).json({ status: 'success', data: { employee } });
});

// @desc    List my shop's delivery employees
// @route   GET /api/deliveries/employees
exports.getDeliveryEmployees = asyncHandler(async (req, res, next) => {
  const shop = await Shop.findOne({ owner: req.user.id });
  if (!shop) return next(new ApiError('Shop not found', 404));

  const employees = await User.find({ employerShop: shop._id, role: 'delivery_employee' }).select('-password');
  res.status(200).json({ status: 'success', results: employees.length, data: { employees } });
});

// ---------- Delivery setup ----------

// @desc    Shop requests an ABAY GEBEYA platform courier
// @route   POST /api/deliveries/request-platform
exports.requestPlatformDelivery = asyncHandler(async (req, res, next) => {
  const { orderId } = req.body;
  const shop = await Shop.findOne({ owner: req.user.id });
  if (!shop) return next(new ApiError('Shop not found', 404));

  const order = await Order.findById(orderId);
  if (!order || order.shop.toString() !== shop._id.toString()) {
    return next(new ApiError('Order not found for your shop', 404));
  }
  if (order.orderStatus !== 'ready_for_pickup') {
    return next(new ApiError('Order must be ready for pickup before requesting delivery', 400));
  }
  const existing = await Delivery.findOne({ order: order._id });
  if (existing) return next(new ApiError('A delivery already exists for this order', 400));

  const checkout = await Checkout.findById(order.checkout);
  if (!checkout?.deliveryAddress?.location?.coordinates) {
    return next(new ApiError('Customer delivery address is missing', 400));
  }

  const feeInfo = deliveryFeeService.calculateDeliveryFee(
    shop.location.coordinates,
    checkout.deliveryAddress.location.coordinates
  );

  const delivery = await Delivery.create({
    order: order._id,
    checkout: checkout._id,
    shop: shop._id,
    customer: order.customer,
    type: 'platform_managed',
    status: 'pending_assignment',
    pickupAddress: { street: shop.address.street, city: 'Bahir Dar', location: shop.location },
    dropoffAddress: checkout.deliveryAddress,
    fee: feeInfo.fee,
    courierEarnings: feeInfo.courierEarning,
    distanceKm: feeInfo.distanceKm,
  });

  order.deliveryMethod = 'platform_managed';
  await order.save();

  res.status(201).json({ status: 'success', data: { delivery } });
});

// @desc    Shop assigns its OWN delivery employee
// @route   POST /api/deliveries/assign-shop-employee
exports.assignShopEmployee = asyncHandler(async (req, res, next) => {
  const { orderId, employeeId } = req.body;
  const shop = await Shop.findOne({ owner: req.user.id });
  if (!shop) return next(new ApiError('Shop not found', 404));

  const order = await Order.findById(orderId);
  if (!order || order.shop.toString() !== shop._id.toString()) {
    return next(new ApiError('Order not found for your shop', 404));
  }
  if (order.orderStatus !== 'ready_for_pickup') {
    return next(new ApiError('Order must be ready for pickup before assigning delivery', 400));
  }
  const existing = await Delivery.findOne({ order: order._id });
  if (existing) return next(new ApiError('A delivery already exists for this order', 400));

  const employee = await User.findOne({
    _id: employeeId,
    role: 'delivery_employee',
    employerShop: shop._id,
    isActive: true,
  });
  if (!employee) return next(new ApiError('Employee not authorized for your shop', 400));

  const checkout = await Checkout.findById(order.checkout);
  const feeInfo = deliveryFeeService.calculateDeliveryFee(
    shop.location.coordinates,
    checkout.deliveryAddress.location.coordinates
  );

  const delivery = await Delivery.create({
    order: order._id,
    checkout: checkout._id,
    shop: shop._id,
    customer: order.customer,
    type: 'shop_managed',
    courier: employee._id,
    status: 'assigned',
    pickupAddress: { street: shop.address.street, city: 'Bahir Dar', location: shop.location },
    dropoffAddress: checkout.deliveryAddress,
    fee: feeInfo.fee,
    courierEarnings: 0,
    distanceKm: feeInfo.distanceKm,
  });

  order.deliveryMethod = 'shop_managed';
  await order.save();

  await issueOtp(delivery);
  await Notification.create({
    recipient: employee._id,
    type: 'delivery_assignment',
    title: 'New Delivery Assigned',
    message: `You have a new delivery for order ${order._id.toString().substring(0, 8)}.`,
  });

  res.status(201).json({ status: 'success', data: { delivery } });
});

// ---------- Admin ----------

// @desc    Admin sees delivery requests waiting for a courier
// @route   GET /api/deliveries/unassigned
exports.getUnassignedDeliveries = asyncHandler(async (req, res, next) => {
  const deliveries = await Delivery.find({ status: 'pending_assignment' })
    .populate('shop', 'name address')
    .populate('order', 'totalAmount');
  res.status(200).json({ status: 'success', results: deliveries.length, data: { deliveries } });
});

// @desc    Admin assigns a platform courier
// @route   POST /api/deliveries/:id/assign-courier
exports.assignPlatformCourier = asyncHandler(async (req, res, next) => {
  const { courierId } = req.body;
  const delivery = await Delivery.findById(req.params.id);
  if (!delivery) return next(new ApiError('Delivery not found', 404));
  if (delivery.type !== 'platform_managed' || delivery.status !== 'pending_assignment') {
    return next(new ApiError('This delivery is not waiting for courier assignment', 400));
  }

  const courier = await User.findOne({
    _id: courierId,
    role: 'delivery_employee',
    employerShop: null,
    isActive: true,
  });
  if (!courier) return next(new ApiError('Valid platform courier not found', 404));

  delivery.courier = courier._id;
  delivery.status = 'assigned';
  await delivery.save();

  await issueOtp(delivery);
  await Notification.create({
    recipient: courier._id,
    type: 'delivery_assignment',
    title: 'New Delivery Assigned',
    message: 'ABAY GEBEYA assigned you a new delivery. Open your courier dashboard.',
  });

  res.status(200).json({ status: 'success', data: { delivery } });
});

// @desc    Admin creates a platform courier account
// @route   POST /api/deliveries/couriers
exports.createPlatformCourier = asyncHandler(async (req, res, next) => {
  const { name, email, phone, password } = req.body;
  if (!name || !email || !password) return next(new ApiError('Name, email and password are required', 400));
  const exists = await User.findOne({ email });
  if (exists) return next(new ApiError('A user with this email already exists', 400));

  const courier = await User.create({ name, email, phone, password, role: 'delivery_employee', employerShop: null });
  courier.password = undefined;
  res.status(201).json({ status: 'success', data: { courier } });
});

// @desc    Admin lists platform couriers
// @route   GET /api/deliveries/couriers
exports.getPlatformCouriers = asyncHandler(async (req, res, next) => {
  const couriers = await User.find({ role: 'delivery_employee', employerShop: null }).select('-password');
  res.status(200).json({ status: 'success', results: couriers.length, data: { couriers } });
});

// @desc    Admin sees all deliveries
// @route   GET /api/deliveries/all
exports.getAllDeliveries = asyncHandler(async (req, res, next) => {
  const deliveries = await Delivery.find()
    .populate('courier', 'name')
    .populate('shop', 'name')
    .populate('order', 'orderStatus totalAmount')
    .sort({ createdAt: -1 })
    .limit(100);
  res.status(200).json({ status: 'success', results: deliveries.length, data: { deliveries } });
});

// ---------- Courier ----------

// @desc    Courier's assigned deliveries
// @route   GET /api/deliveries/my-deliveries
exports.getMyDeliveries = asyncHandler(async (req, res, next) => {
  const deliveries = await Delivery.find({ courier: req.user.id })
    .populate('shop', 'name address phone')
    .populate('customer', 'name phone')
    .populate('order', 'orderStatus totalAmount items')
    .sort({ createdAt: -1 });
  res.status(200).json({ status: 'success', results: deliveries.length, data: { deliveries } });
});

// @desc    Courier updates status; 'delivered' requires the customer OTP
// @route   PATCH /api/deliveries/:id/status
exports.updateDeliveryStatus = asyncHandler(async (req, res, next) => {
  const { status, otp, failureReason } = req.body;

  const delivery = await Delivery.findById(req.params.id);
  if (!delivery) return next(new ApiError('Delivery not found', 404));
  if (delivery.courier?.toString() !== req.user.id) {
    return next(new ApiError('This delivery is not assigned to you', 403));
  }

  const allowed = TRANSITIONS[delivery.status] || [];
  if (!allowed.includes(status)) {
    return next(new ApiError(`Cannot move from ${delivery.status} to ${status}`, 400));
  }

  if (status === 'delivered') {
    if (!otp) return next(new ApiError('OTP code is required to complete delivery', 400));
    const check = otpService.verifyOtp(delivery, otp);
    if (!check.ok) return next(new ApiError(check.message, 400));

    delivery.otpUsed = true;
    delivery.deliveredAt = new Date();

    const order = await Order.findById(delivery.order);
    if (order) {
      order.orderStatus = 'delivered';
      await order.save();
    }

    // COD: record collection; when ALL orders of the checkout are delivered, mark it paid
    const checkout = await Checkout.findById(delivery.checkout);
    if (checkout && checkout.paymentMethod === 'cod') {
      delivery.codCollected = true;
      const siblings = await Order.find({ checkout: checkout._id });
      const allDelivered = siblings.every((o) => o.orderStatus === 'delivered');
      if (allDelivered && checkout.paymentStatus !== 'paid') {
        checkout.paymentStatus = 'paid';
        await checkout.save();
      }
    }

    if (delivery.type === 'platform_managed' && delivery.courierEarnings > 0) {
      await CourierEarning.create({
        courier: delivery.courier,
        delivery: delivery._id,
        order: delivery.order,
        amount: delivery.courierEarnings,
        status: 'pending',
      });
    }
  }

  if (status === 'failed') {
    delivery.failureReason = failureReason || 'No reason provided';
  }

  delivery.status = status;
  await delivery.save();

  await Notification.create({
    recipient: delivery.customer,
    type: 'delivery_update',
    title: 'Delivery Update',
    message: `Your delivery status is now: ${status.replace(/_/g, ' ')}.`,
  });

  res.status(200).json({ status: 'success', data: { delivery } });
});

// @desc    Shop owner monitors deliveries for their shop
// @route   GET /api/deliveries/shop-deliveries
exports.getShopDeliveries = asyncHandler(async (req, res, next) => {
  const shop = await Shop.findOne({ owner: req.user.id });
  if (!shop) return next(new ApiError('Shop not found', 404));

  const deliveries = await Delivery.find({ shop: shop._id })
    .populate('courier', 'name phone')
    .populate('order', 'orderStatus')
    .sort({ createdAt: -1 });
  res.status(200).json({ status: 'success', results: deliveries.length, data: { deliveries } });
});

// @desc    Single delivery details (owner-checked)
// @route   GET /api/deliveries/:id
exports.getDeliveryById = asyncHandler(async (req, res, next) => {
  const delivery = await Delivery.findById(req.params.id)
    .populate('shop', 'name address phone location')
    .populate('customer', 'name phone')
    .populate('courier', 'name phone')
    .populate('order', 'orderStatus items totalAmount');

  if (!delivery) return next(new ApiError('Delivery not found', 404));

  const isCourier = delivery.courier?._id?.toString() === req.user.id;
  const isCustomer = delivery.customer._id.toString() === req.user.id;
  const shop = await Shop.findOne({ owner: req.user.id });
  const isShopOwner = shop && delivery.shop._id.toString() === shop._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (!isCourier && !isCustomer && !isShopOwner && !isAdmin) {
    return next(new ApiError('Not authorized to view this delivery', 403));
  }

  res.status(200).json({ status: 'success', data: { delivery } });
});