// backend/services/deliveryFeeService.js
const config = require('../config/delivery');
const { haversineKm } = require('../utils/geo');

// Returns { distanceKm, fee, courierEarning } for a trip inside Bahir Dar
exports.calculateDeliveryFee = (shopCoords, customerCoords) => {
  const distanceKm = Math.round(haversineKm(shopCoords, customerCoords) * 10) / 10;
  const billableKm = Math.max(0, distanceKm - config.FREE_DISTANCE_KM);
  const fee = Math.round(config.DELIVERY_BASE_FEE + billableKm * config.DELIVERY_PER_KM_FEE);
  const courierEarning = Math.round(fee * config.COURIER_EARNING_SHARE);
  
  return { distanceKm, fee, courierEarning };
};