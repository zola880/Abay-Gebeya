// backend/config/delivery.js
// NOTE: These are placeholder defaults pending approved business decisions.
module.exports = {
  BAHIR_DAR_BOUNDS: {
    minLat: 11.50,
    maxLat: 11.68,
    minLng: 37.28,
    maxLng: 37.50,
  },
  DELIVERY_BASE_FEE: 50,        
  FREE_DISTANCE_KM: 2,          
  DELIVERY_PER_KM_FEE: 10,      
  COURIER_EARNING_SHARE: 0.7,   
  OTP_EXPIRY_HOURS: 6,          
};