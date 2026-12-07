// backend/middleware/authMiddleware.js
const jwt = require('jsonwebtoken');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const User = require('../models/User');

// Protect routes - verify token and get user
exports.protect = asyncHandler(async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    // Extract token from "Bearer <token>"
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return next(new ApiError('You are not logged in. Please log in to get access.', 401));
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Find user based on token payload
    req.user = await User.findById(decoded.id);

    if (!req.user) {
      return next(new ApiError('The user belonging to this token no longer exists.', 401));
    }

    if (!req.user.isActive) {
      return next(new ApiError('Your account has been deactivated. Please contact support.', 403));
    }

    next();
  } catch (error) {
    return next(new ApiError('Invalid token. Please log in again.', 401));
  }
});

// Restrict to specific roles
exports.restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new ApiError('You do not have permission to perform this action.', 403)
      );
    }
    next();
  };
};