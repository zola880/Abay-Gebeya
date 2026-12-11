// backend/sockets/index.js
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const Notification = require('../models/Notification');

let io = null;

exports.initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.NODE_ENV === 'production' ? process.env.FRONTEND_URL : 'http://localhost:5173',
      credentials: true,
    },
  });

  // Authenticate every socket connection with the user's JWT
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('unauthorized'));
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = String(decoded.id);
      next();
    } catch (err) {
      next(new Error('unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    socket.join(`user:${socket.userId}`);
  });

  // Any Notification saved anywhere in the backend is pushed live
  Notification.schema.post('save', (doc) => {
    if (!io) return;
    io.to(`user:${String(doc.recipient)}`).emit('notification', {
      _id: doc._id,
      type: doc.type,
      title: doc.title,
      message: doc.message,
      isRead: doc.isRead,
      createdAt: doc.createdAt,
    });
  });

  return io;
};

exports.emitToUser = (userId, event, payload) => {
  if (io) io.to(`user:${String(userId)}`).emit(event, payload);
};