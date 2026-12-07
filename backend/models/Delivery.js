// backend/models/Delivery.js
const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema({
  street: String,
  city: { type: String, default: 'Bahir Dar' },
  subCity: String,
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: [Number],
  },
  phone: String,
}, { _id: false });

const deliverySchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, unique: true },
    checkout: { type: mongoose.Schema.Types.ObjectId, ref: 'Checkout', required: true },
    shop: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop', required: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    courier: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    type: { type: String, enum: ['shop_managed', 'platform_managed'], required: true },
    status: {
      type: String,
      enum: [
        'pending_assignment', 'assigned', 'accepted', 'arrived_at_shop',
        'picked_up', 'in_transit', 'arrived_at_customer', 'delivered',
        'failed', 'cancelled',
      ],
      default: 'pending_assignment',
    },
    otpCode: { type: String, default: null },
    otpExpiresAt: { type: Date, default: null },
    otpUsed: { type: Boolean, default: false },
    otpAttempts: { type: Number, default: 0 },
    pickupAddress: addressSchema,
    dropoffAddress: addressSchema,
    fee: { type: Number, default: 0 },
    courierEarnings: { type: Number, default: 0 },
    distanceKm: { type: Number, default: 0 },
    codCollected: { type: Boolean, default: false },
    failureReason: String,
    deliveredAt: Date,
  },
  { timestamps: true }
);

deliverySchema.index({ 'pickupAddress.location': '2dsphere' });
deliverySchema.index({ 'dropoffAddress.location': '2dsphere' });

module.exports = mongoose.model('Delivery', deliverySchema);