// backend/models/Expense.js
const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema(
  {
    shop: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop', required: true },
    title: { type: String, required: [true, 'Please provide an expense title'], trim: true },
    category: {
      type: String,
      enum: ['rent', 'salaries', 'utilities', 'inventory_purchase', 'marketing', 'transport', 'maintenance', 'other'],
      default: 'other',
    },
    amount: { type: Number, required: [true, 'Please provide an amount'], min: [0, 'Amount cannot be negative'] },
    date: { type: Date, default: Date.now },
    notes: { type: String, default: '' },
    recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Expense', expenseSchema);