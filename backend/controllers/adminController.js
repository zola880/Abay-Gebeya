// backend/controllers/adminController.js
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const Shop = require('../models/Shop');
const User = require('../models/User');

// @desc    Get all shops (with filtering for pending approvals)
// @route   GET /api/admin/shops?status=pending
// @access  Private (Admin)
exports.getAllShops = asyncHandler(async (req, res, next) => {
  // Allow filtering by status (e.g., ?status=pending)
  const filter = {};
  if (req.query.status) {
    filter.approvalStatus = req.query.status;
  }

  const shops = await Shop.find(filter).populate('owner', 'name email');

  res.status(200).json({
    status: 'success',
    results: shops.length,
    data: { shops },
  });
});

// @desc    Approve or Reject a shop
// @route   PATCH /api/admin/shops/:id/approval
// @access  Private (Admin)
exports.updateShopApproval = asyncHandler(async (req, res, next) => {
  const { status, rejectionReason } = req.body;

  if (!['approved', 'rejected', 'suspended'].includes(status)) {
    return next(new ApiError('Invalid status value.', 400));
  }

  const shop = await Shop.findById(req.params.id);

  if (!shop) {
    return next(new ApiError('Shop not found.', 404));
  }

  shop.approvalStatus = status;
  if (status === 'rejected') {
    shop.rejectionReason = rejectionReason || 'No reason provided.';
  } else {
    shop.rejectionReason = null;
  }

  await shop.save();

  res.status(200).json({
    status: 'success',
    data: { shop },
  });
});

// @desc    Get all users (Admin dashboard)
// @route   GET /api/admin/users
// @access  Private (Admin)
exports.getAllUsers = asyncHandler(async (req, res, next) => {
  const users = await User.find().select('-password');

  res.status(200).json({
    status: 'success',
    results: users.length,
    data: { users },
  });
});