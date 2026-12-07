// backend/models/Order.js
const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    checkout: { type: mongoose.Schema.Types.ObjectId, ref: 'Checkout', required: true },
    shop: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop', required: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
        name: String,
        price: Number,
        quantity: Number,
        image: String,
      },
    ],
    totalAmount: { type: Number, required: true },
    orderStatus: {
      type: String,
      enum: [
        'pending_shop_approval',
        'accepted',
        'rejected',
        'ready_for_pickup',
        'in_transit',
        'delivered',
        'cancelled',
      ],
      default: 'pending_shop_approval',
    },
    rejectionReason: { type: String, default: null },
    deliveryMethod: {
      type: String,
      enum: ['shop_managed', 'platform_managed'],
      default: 'platform_managed',
    },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// Reverse populate: the Delivery record belonging to this order
orderSchema.virtual('delivery', {
  ref: 'Delivery',
  localField: '_id',
  foreignField: 'order',
  justOne: true,
});

module.exports = mongoose.model('Order', orderSchema);