// backend/config/chapa.js
module.exports = {
  secretKey: process.env.CHAPA_SECRET_KEY,
  publicKey: process.env.CHAPA_PUBLIC_KEY,
  baseUrl: 'https://api.chapa.co/v1',
  frontendReturnUrl: process.env.NODE_ENV === 'production' 
    ? `${process.env.FRONTEND_URL}/payment/result` 
    : 'http://localhost:5173/payment/result'
};