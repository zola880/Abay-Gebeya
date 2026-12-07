// backend/controllers/paymentController.js
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const Checkout = require('../models/Checkout');
const chapaService = require('../services/chapaService');
const chapaConfig = require('../config/chapa');

// @desc    Initialize online payment (Chapa)
// @route   POST /api/payments/initialize
exports.initializePayment = asyncHandler(async (req, res, next) => {
  const { checkoutId } = req.body;

  const checkout = await Checkout.findById(checkoutId).populate('customer', 'name email phone');
  
  if (!checkout) return next(new ApiError('Checkout not found', 404));
  if (checkout.customer._id.toString() !== req.user.id) {
    return next(new ApiError('Not authorized for this checkout', 403));
  }
  if (checkout.paymentMethod !== 'chapa') {
    return next(new ApiError('This checkout is not set for online payment', 400));
  }

  // Create a unique transaction reference for our database
  const txRef = `ABAY-${checkout._id}-${Date.now()}`;

  const payload = {
    amount: checkout.totalAmount,
    currency: 'ETB',
    email: checkout.customer.email || 'customer@abaygebeya.com', 
    first_name: checkout.customer.name.split(' ')[0],
    last_name: checkout.customer.name.split(' ')[1] || 'Customer',
    phone_number: checkout.customer.phone || '0900000000',
    tx_ref: txRef,
    return_url: `${chapaConfig.frontendReturnUrl}`, // Where Chapa redirects the browser
    customization: {
      title: 'ABAY GEBEYA',
      description: `Payment for Checkout #${checkout._id.toString().substring(0, 8)}`
    }
  };

  const chapaResponse = await chapaService.initialize(payload);

  // Save the transaction reference to our DB so we can verify it later
  checkout.transactionRef = txRef;
  await checkout.save();

  res.status(200).json({
    status: 'success',
    data: { checkoutUrl: chapaResponse.data.checkout_url, txRef }
  });
});

// @desc    Verify payment status (called after redirect from Chapa)
// @route   GET /api/payments/verify/:txRef
exports.verifyPayment = asyncHandler(async (req, res, next) => {
  const { txRef } = req.params;

  const chapaResponse = await chapaService.verify(txRef);
  
  // Chapa returns status: 'success' when payment is confirmed
  if (chapaResponse.data.status === 'success') {
    const checkout = await Checkout.findOne({ transactionRef: txRef });
    if (!checkout) return next(new ApiError('Checkout record not found for this transaction', 404));

    // Prevent double-processing if the user refreshes the page
    if (checkout.paymentStatus !== 'paid') {
      checkout.paymentStatus = 'paid';
      await checkout.save();
    }

    res.status(200).json({ status: 'success', message: 'Payment verified successfully', data: { checkout } });
  } else {
    res.status(200).json({ status: 'fail', message: 'Payment was not successful or is still pending', data: chapaResponse.data });
  }
});