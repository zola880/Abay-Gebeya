// backend/controllers/authController.js
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const User = require('../models/User');

// Generate JWT Token
const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '30d',
  });
};

// Create and send token response
const createSendToken = (user, statusCode, res) => {
  const token = signToken(user._id);

  // Remove password from output
  user.password = undefined;

  res.status(statusCode).json({
    status: 'success',
    token,
    data: {
      user,
    },
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
exports.register = asyncHandler(async (req, res, next) => {
  const { name, email, password, phone, role } = req.body;

  // Basic validation
  if (!name || !email || !password) {
    return next(new ApiError('Please provide name, email, and password.', 400));
  }

  // Security: Prevent regular users from registering directly as 'admin' via API
  let assignedRole = role || 'customer';
  if (assignedRole === 'admin') {
    return next(new ApiError('Admin accounts cannot be registered via public API.', 403));
  }

  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return next(new ApiError('An account with this email already exists.', 400));
  }

  // Create user
  const user = await User.create({
    name,
    email,
    password,
    phone,
    role: assignedRole,
  });

  createSendToken(user, 201, res);
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  // 1) Check if email and password exist
  if (!email || !password) {
    return next(new ApiError('Please provide email and password.', 400));
  }

  // 2) Check if user exists && password is correct
  // Note: password has select: false in schema, so we must explicitly select it
  const user = await User.findOne({ email }).select('+password');

  if (!user || !(await user.matchPassword(password))) {
    return next(new ApiError('Incorrect email or password.', 401));
  }

  if (!user.isActive) {
    return next(new ApiError('Your account has been deactivated.', 403));
  }

  // 3) If everything ok, send token to client
  createSendToken(user, 200, res);
});

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = asyncHandler(async (req, res, next) => {
  // req.user is attached by the protect middleware
  const user = await User.findById(req.user.id);

  res.status(200).json({
    status: 'success',
    data: {
      user,
    },
  });
});

// @desc    Logout user / Clear cookie (if using cookies)
// @route   GET /api/auth/logout
// @access  Private
exports.logout = asyncHandler(async (req, res, next) => {
  // For JWT stored in localStorage/frontend state, logout is handled client-side.
  // We just send a success message.
  res.status(200).json({
    status: 'success',
    message: 'Logged out successfully.',
  });
});