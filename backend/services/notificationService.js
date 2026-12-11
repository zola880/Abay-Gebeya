// backend/services/notificationService.js
const Notification = require('../models/Notification');

// Saving a Notification automatically pushes it over Socket.IO
// (hook registered in sockets/index.js)
exports.createNotification = async (userId, type, title, message) => {
  try {
    return await Notification.create({ recipient: userId, type, title, message });
  } catch (err) {
    console.error('Notification failed:', err.message);
  }
};