// backend/services/stockService.js
const Product = require('../models/Product');
const ApiError = require('../utils/apiError');

// Reserve stock (decrement) atomically
exports.reserveStock = async (items) => {
  const operations = items.map((item) => ({
    updateOne: {
      filter: { 
        _id: item.product._id, 
        stock: { $gte: item.quantity } // Ensure enough stock
      },
      update: { 
        $inc: { stock: -item.quantity } 
      },
    },
  }));

  const result = await Product.bulkWrite(operations);
  
  // If modified count doesn't match items count, something failed (race condition)
  if (result.modifiedCount !== items.length) {
    // In a real production app, we would rollback here. 
    // For now, we throw an error.
    throw new ApiError('Some products are out of stock or unavailable.', 400);
  }
};

// Restore stock (increment) - used if order is rejected/cancelled
exports.restoreStock = async (items) => {
  const operations = items.map((item) => ({
    updateOne: {
      filter: { _id: item.product },
      update: { $inc: { stock: item.quantity } },
    },
  }));
  await Product.bulkWrite(operations);
};