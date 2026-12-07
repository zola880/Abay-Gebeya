// backend/models/Checkout.js
const mongoose = require('mongoose');

const checkoutSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    // Total amount paid by customer across all shops
    totalAmount: {
      type: Number,
      required: true,
    },
    paymentMethod: {
      type: String,
      enum: ['chapa', 'cod'], // Online or Cash on Delivery
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
    },
    // Reference to Chapa transaction ID if online
    transactionRef: {
      type: String,
      default: null,
    },
    // Array of Order IDs created from this checkout
    orders: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order',
      },
    ],
    deliveryAddress: {
      street: String,
      city: { type: String, default: 'Bahir Dar' },
      location: {
        type: { type: String, enum: ['Point'], default: 'Point' },
        coordinates: [Number],
      },
      phone: String,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Checkout', checkoutSchema);