// backend/controllers/expenseController.js
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const Expense = require('../models/Expense');
const Shop = require('../models/Shop');

const getMyShop = (userId) => Shop.findOne({ owner: userId });

// @desc    Record a business expense
// @route   POST /api/expenses
exports.createExpense = asyncHandler(async (req, res, next) => {
  const shop = await getMyShop(req.user.id);
  if (!shop) return next(new ApiError('Shop not found', 404));

  const { title, category, amount, date, notes } = req.body;
  if (!title || amount === undefined) {
    return next(new ApiError('Title and amount are required', 400));
  }

  const expense = await Expense.create({
    shop: shop._id,
    title,
    category,
    amount,
    date: date || Date.now(),
    notes,
    recordedBy: req.user.id,
  });

  res.status(201).json({ status: 'success', data: { expense } });
});

// @desc    List my shop's expenses (optional ?from=&to=)
// @route   GET /api/expenses
exports.getExpenses = asyncHandler(async (req, res, next) => {
  const shop = await getMyShop(req.user.id);
  if (!shop) return next(new ApiError('Shop not found', 404));

  const filter = { shop: shop._id };
  if (req.query.from || req.query.to) {
    filter.date = {};
    if (req.query.from) filter.date.$gte = new Date(req.query.from);
    if (req.query.to) filter.date.$lte = new Date(new Date(req.query.to).getTime() + 86400000 - 1);
  }

  const expenses = await Expense.find(filter).sort({ date: -1 });
  res.status(200).json({ status: 'success', results: expenses.length, data: { expenses } });
});

// @desc    Update an expense
// @route   PATCH /api/expenses/:id
exports.updateExpense = asyncHandler(async (req, res, next) => {
  const shop = await getMyShop(req.user.id);
  if (!shop) return next(new ApiError('Shop not found', 404));

  const expense = await Expense.findById(req.params.id);
  if (!expense) return next(new ApiError('Expense not found', 404));
  if (expense.shop.toString() !== shop._id.toString()) {
    return next(new ApiError('Not authorized to edit this expense', 403));
  }

  const { title, category, amount, date, notes } = req.body;
  if (title) expense.title = title;
  if (category) expense.category = category;
  if (amount !== undefined) expense.amount = amount;
  if (date) expense.date = date;
  if (notes !== undefined) expense.notes = notes;
  await expense.save();

  res.status(200).json({ status: 'success', data: { expense } });
});

// @desc    Delete an expense
// @route   DELETE /api/expenses/:id
exports.deleteExpense = asyncHandler(async (req, res, next) => {
  const shop = await getMyShop(req.user.id);
  if (!shop) return next(new ApiError('Shop not found', 404));

  const expense = await Expense.findById(req.params.id);
  if (!expense) return next(new ApiError('Expense not found', 404));
  if (expense.shop.toString() !== shop._id.toString()) {
    return next(new ApiError('Not authorized to delete this expense', 403));
  }

  await expense.deleteOne();
  res.status(204).json({ status: 'success', data: null });
});