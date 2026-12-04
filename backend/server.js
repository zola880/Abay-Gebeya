// backend/server.js
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { createServer } = require('http');

// Load environment variables
dotenv.config();

// Import DB connection
const connectDB = require('./config/db');

// Import utilities
const ApiError = require('./utils/apiError');

// Initialize Express app
const app = express();
const httpServer = createServer(app);

// Connect to Database
connectDB();

// Global Middlewares
app.use(helmet()); // Set security HTTP headers
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? 'YOUR_FRONTEND_URL' 
    : 'http://localhost:5173', // Vite default port
  credentials: true
}));
app.use(express.json({ limit: '10kb' })); // Body parser, limit to 10kb
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Development logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'ABAY GEBEYA API is running smoothly',
    timestamp: new Date().toISOString()
  });
});

// TODO: We will mount our routes here in the next steps (e.g., app.use('/api/auth', authRoutes))

// Handle undefined routes (404)
app.all('*', (req, res, next) => {
  next(new ApiError(`Can't find ${req.originalUrl} on this server!`, 404));
});

// Global Error Handler
app.use((err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  // Mongoose bad ObjectId
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    err.message = 'Resource not found';
    err.statusCode = 404;
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    err.message = 'Duplicate field value entered. Please use another value.';
    err.statusCode = 400;
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(val => val.message);
    err.message = errors.join('. ');
    err.statusCode = 400;
  }

  res.status(err.statusCode).json({
    status: err.status,
    message: err.message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// Start Server
const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`.yellow.bold);
});