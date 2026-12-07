// backend/services/otpService.js
const crypto = require('crypto');
const config = require('../config/delivery');

exports.generateOtp = () => {
  const code = String(crypto.randomInt(100000, 999999));
  const expiresAt = new Date(Date.now() + config.OTP_EXPIRY_HOURS * 60 * 60 * 1000);
  return { code, expiresAt };
};

// Returns { ok, message } — prevents invalid, expired and reused OTPs
exports.verifyOtp = (delivery, enteredCode) => {
  if (!delivery.otpCode) return { ok: false, message: 'No OTP was generated for this delivery.' };
  if (delivery.otpUsed) return { ok: false, message: 'This OTP was already used.' };
  if (new Date() > delivery.otpExpiresAt) return { ok: false, message: 'This OTP has expired.' };
  if (delivery.otpCode !== String(enteredCode).trim()) return { ok: false, message: 'Invalid OTP code.' };
  return { ok: true };
};