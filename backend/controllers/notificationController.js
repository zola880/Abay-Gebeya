// backend/controllers/notificationController.js
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const Notification = require('../models/Notification');

exports.getMyNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ recipient: req.user.id })
    .sort({ createdAt: -1 })
    .limit(50);
  const unread = notifications.filter((n) => !n.isRead).length;

  res.status(200).json({
    status: 'success',
    results: notifications.length,
    data: { notifications, unread },
  });
});

exports.markRead = asyncHandler(async (req, res, next) => {
  const n = await Notification.findOne({ _id: req.params.id, recipient: req.user.id });
  if (!n) return next(new ApiError('Notification not found', 404));
  n.isRead = true;
  await n.save();
  res.status(200).json({ status: 'success', data: { notification: n } });
});

exports.markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ recipient: req.user.id, isRead: false }, { isRead: true });
  res.status(200).json({ status: 'success' });
});