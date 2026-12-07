// backend/controllers/categoryController.js
const asyncHandler = require('../utils/asyncHandler');
const Category = require('../models/Category');

exports.getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find();
  res.status(200).json({
    status: 'success',
    results: categories.length,
    data: { categories },
  });
});