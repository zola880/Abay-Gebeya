// backend/controllers/checkoutController.js
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const Checkout = require('../models/Checkout');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Shop = require('../models/Shop');
const { reserveStock } = require('../services/stockService');
const notificationService = require('../services/notificationService');

const shortId = (id) => String(id).substring(0, 8);

// @desc    Create checkout (split cart into independent shop orders)
// @route   POST /api/checkout
exports.createCheckout = asyncHandler(async (req, res, next) => {
  const { cartItems, deliveryAddress, paymentMethod } = req.body;

  if (!cartItems || cartItems.length === 0) {
    return next(new ApiError('Cart is empty', 400));
  }

  const productIds = cartItems.map((item) => item.product._id);
  const products = await Product.find({ _id: { $in: productIds } }).populate('shop');

  if (products.length !== cartItems.length) {
    return next(new ApiError('Some products in your cart are no longer available.', 400));
  }

  const validatedItems = cartItems.map((cartItem) => {
    const product = products.find((p) => p._id.toString() === cartItem.product._id);
    if (!product.isAvailable || product.stock < cartItem.quantity) {
      throw new ApiError(`Product "${product.name}" is out of stock.`);
    }
    return { product, quantity: cartItem.quantity, price: product.price, shop: product.shop };
  });

  try {
    await reserveStock(validatedItems);
  } catch (error) {
    return next(error);
  }

  const shopGroups = {};
  let grandTotal = 0;

  validatedItems.forEach((item) => {
    const shopId = item.shop._id.toString();
    if (!shopGroups[shopId]) shopGroups[shopId] = { shop: item.shop._id, items: [], total: 0 };
    shopGroups[shopId].items.push({
      product: item.product._id,
      name: item.product.name,
      price: item.price,
      quantity: item.quantity,
      image: item.product.images[0]?.url,
    });
    shopGroups[shopId].total += item.price * item.quantity;
    grandTotal += item.price * item.quantity;
  });

  const checkout = await Checkout.create({
    customer: req.user.id,
    totalAmount: grandTotal,
    paymentMethod,
    paymentStatus: 'pending',
    deliveryAddress,
  });

  const orderIds = [];
  for (const shopId in shopGroups) {
    const group = shopGroups[shopId];
    const order = await Order.create({
      checkout: checkout._id,
      shop: group.shop,
      customer: req.user.id,
      items: group.items,
      totalAmount: group.total,
      orderStatus: 'pending_shop_approval',
    });
    orderIds.push(order._id);

    // Notify the shop owner of the new order (live via socket)
    const shopDoc = await Shop.findById(group.shop).select('owner name');
    if (shopDoc) {
      await notificationService.createNotification(
        shopDoc.owner,
        'new_order',
        'New order received',
        `You have a new order #${shortId(order._id)} worth ETB ${group.total} from ABAY GEBEYA.`
      );
    }
  }

  checkout.orders = orderIds;
  await checkout.save();

  res.status(201).json({
    status: 'success',
    data: { checkout, message: `Checkout successful. ${orderIds.length} orders created.` },
  });
});

// @desc    Get customer's checkouts with per-order delivery status + OTP (dev channel)
// @route   GET /api/checkout/my-checkouts
exports.getMyCheckouts = asyncHandler(async (req, res, next) => {
  const checkouts = await Checkout.find({ customer: req.user.id })
    .populate({
      path: 'orders',
      populate: [
        { path: 'shop', select: 'name logo' },
        { path: 'delivery', select: 'status type fee otpCode otpUsed deliveredAt' },
      ],
    })
    .sort({ createdAt: -1 });

  res.status(200).json({ status: 'success', results: checkouts.length, data: { checkouts } });
});