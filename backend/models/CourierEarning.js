// backend/models/CourierEarning.js
const mongoose = require('mongoose');

const courierEarningSchema = new mongoose.Schema(
  {
    courier: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    delivery: { type: mongoose.Schema.Types.ObjectId, ref: 'Delivery', required: true },
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
    amount: { type: Number, required: true },
    status: { type: String, enum: ['pending', 'paid_out'], default: 'pending' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('CourierEarning', courierEarningSchema);