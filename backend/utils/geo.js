// backend/utils/geo.js
const { BAHIR_DAR_BOUNDS } = require('../config/delivery');

// coords = [longitude, latitude] (GeoJSON order)
exports.isWithinBahirDar = (coords) => {
  if (!Array.isArray(coords) || coords.length !== 2) return false;
  const [lng, lat] = coords;
  return (
    lat >= BAHIR_DAR_BOUNDS.minLat &&
    lat <= BAHIR_DAR_BOUNDS.maxLat &&
    lng >= BAHIR_DAR_BOUNDS.minLng &&
    lng <= BAHIR_DAR_BOUNDS.maxLng
  );
};

// Haversine distance in km between two [lng, lat] points
exports.haversineKm = (a, b) => {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b[1] - a[1]);
  const dLng = toRad(b[0] - a[0]);
  const lat1 = toRad(a[1]);
  const lat2 = toRad(b[1]);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};