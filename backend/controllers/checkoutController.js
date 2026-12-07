// backend/controllers/checkoutController.js
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const Checkout = require('../models/Checkout');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { reserveStock } = require('../services/stockService');

// @desc    Create checkout (split cart into orders)
// @route   POST /api/checkout
// @access  Private (Customer)
exports.createCheckout = asyncHandler(async (req, res, next) => {
  const { cartItems, deliveryAddress, paymentMethod } = req.body;

  if (!cartItems || cartItems.length === 0) {
    return next(new ApiError('Cart is empty', 400));
  }

  // 1. Validate Products & Stock (Fetch fresh data from DB)
  const productIds = cartItems.map((item) => item.product._id);
  const products = await Product.find({ _id: { $in: productIds } }).populate('shop');

  if (products.length !== cartItems.length) {
    return next(new ApiError('Some products in your cart are no longer available.', 400));
  }

  // Map cart items with fresh DB data
  const validatedItems = cartItems.map((cartItem) => {
    const product = products.find((p) => p._id.toString() === cartItem.product._id);
    if (!product.isAvailable || product.stock < cartItem.quantity) {
      throw new ApiError(`Product "${product.name}" is out of stock.`);
    }
    return {
      product: product,
      quantity: cartItem.quantity,
      price: product.price, // Use DB price, not frontend price
      shop: product.shop,
    };
  });

  // 2. Reserve Stock (Atomic decrement)
  try {
    await reserveStock(validatedItems);
  } catch (error) {
    return next(error);
  }

  // 3. Group by Shop
  const shopGroups = {};
  let grandTotal = 0;

  validatedItems.forEach((item) => {
    const shopId = item.shop._id.toString();
    if (!shopGroups[shopId]) {
      shopGroups[shopId] = {
        shop: item.shop._id,
        items: [],
        total: 0,
      };
    }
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

  // 4. Create Parent Checkout Record
  const checkout = await Checkout.create({
    customer: req.user.id,
    totalAmount: grandTotal,
    paymentMethod,
    paymentStatus: paymentMethod === 'cod' ? 'pending' : 'pending', // Chapa will update this later
    deliveryAddress,
  });

  // 5. Create Individual Shop Orders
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
  }

  // 6. Link Orders to Checkout
  checkout.orders = orderIds;
  await checkout.save();

  res.status(201).json({
    status: 'success',
    data: {
      checkout,
      message: `Checkout successful. ${orderIds.length} orders created for different shops.`,
    },
  });
});

// @desc    Get customer's checkouts
// @route   GET /api/checkout/my-checkouts
// @access  Private (Customer)
exports.getMyCheckouts = asyncHandler(async (req, res, next) => {
  const checkouts = await Checkout.find({ customer: req.user.id })
    .populate({
      path: 'orders',
      populate: { path: 'shop', select: 'name logo' },
    })
    .sort({ createdAt: -1 });

  res.status(200).json({
    status: 'success',
    results: checkouts.length,
    data: { checkouts },
  });
});