// backend/controllers/reportController.js
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const Shop = require('../models/Shop');
const Order = require('../models/Order');
const Expense = require('../models/Expense');
const Product = require('../models/Product');

// @desc    Business summary for the selected period
// @route   GET /api/reports/summary?from=&to=
exports.getSummary = asyncHandler(async (req, res, next) => {
  const shop = await Shop.findOne({ owner: req.user.id });
  if (!shop) return next(new ApiError('Shop not found', 404));

  const from = req.query.from ? new Date(req.query.from) : new Date(Date.now() - 30 * 86400000);
  const to = req.query.to ? new Date(new Date(req.query.to).getTime() + 86400000 - 1) : new Date();
  const range = { $gte: from, $lte: to };

  const orders = await Order.find({ shop: shop._id, createdAt: range });

  // Gross sales = committed orders (accepted and beyond, excluding rejected/cancelled)
  const committed = orders.filter((o) => !['rejected', 'cancelled'].includes(o.orderStatus));
  // Revenue = money actually realized (delivered orders only)
  const delivered = orders.filter((o) => o.orderStatus === 'delivered');

  const grossSales = committed.reduce((sum, o) => sum + o.totalAmount, 0);
  const revenue = delivered.reduce((sum, o) => sum + o.totalAmount, 0);

  const expenseAgg = await Expense.aggregate([
    { $match: { shop: shop._id, date: range } },
    { $group: { _id: null, total: { $sum: '$amount' } } },
  ]);
  const expenses = expenseAgg[0]?.total || 0;
  const profit = revenue - expenses;

  const topProducts = await Order.aggregate([
    { $match: { shop: shop._id, orderStatus: 'delivered', createdAt: range } },
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.product',
        name: { $first: '$items.name' },
        totalSold: { $sum: '$items.quantity' },
        revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
      },
    },
    { $sort: { totalSold: -1 } },
    { $limit: 5 },
  ]);

  const dailySales = await Order.aggregate([
    { $match: { shop: shop._id, orderStatus: 'delivered', createdAt: range } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        total: { $sum: '$totalAmount' },
        orders: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const lowStock = await Product.find({ shop: shop._id, stock: { $lte: 5 } })
    .select('name stock')
    .sort({ stock: 1 })
    .limit(8);

  res.status(200).json({
    status: 'success',
    data: {
      range: { from, to },
      summary: {
        grossSales,
        revenue,
        expenses,
        profit,
        ordersCount: orders.length,
        committedCount: committed.length,
        deliveredCount: delivered.length,
        rejectedCount: orders.filter((o) => o.orderStatus === 'rejected').length,
      },
      topProducts,
      dailySales,
      lowStock,
    },
  });
});