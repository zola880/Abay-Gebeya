// backend/services/chapaService.js
const axios = require('axios');
const config = require('../config/chapa');
const ApiError = require('../utils/apiError');

const chapaApi = axios.create({
  baseURL: config.baseUrl,
  headers: {
    Authorization: `Bearer ${config.secretKey}`,
    'Content-Type': 'application/json',
  },
});

// Initialize a transaction and get the Chapa checkout URL
exports.initialize = async (payload) => {
  try {
    const response = await chapaApi.post('/transaction/initialize', payload);
    return response.data; // Contains data.checkout_url
  } catch (error) {
    console.error('Chapa initialization failed:', error.response?.data || error.message);
    throw new ApiError('Failed to initialize payment with Chapa', 500);
  }
};

// Verify if a transaction was actually paid (prevents frontend spoofing)
exports.verify = async (txRef) => {
  try {
    const response = await chapaApi.get(`/transaction/verify/${txRef}`);
    return response.data; 
  } catch (error) {
    console.error('Chapa verification failed:', error.response?.data || error.message);
    throw new ApiError('Failed to verify payment with Chapa', 500);
  }
};