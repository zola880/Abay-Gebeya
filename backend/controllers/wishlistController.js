// backend/controllers/wishlistController.js
const asyncHandler = require('../utils/asyncHandler');
const Wishlist = require('../models/Wishlist');

exports.getWishlist = asyncHandler(async (req, res) => {
  let wl = await Wishlist.findOne({ user: req.user.id }).populate({
    path: 'products',
    populate: [{ path: 'shop', select: 'name' }, { path: 'category', select: 'name' }],
  });
  if (!wl) wl = await Wishlist.create({ user: req.user.id, products: [] });

  res.status(200).json({
    status: 'success',
    data: { products: wl.products, count: wl.products.length },
  });
});

exports.toggleProduct = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  let wl = await Wishlist.findOne({ user: req.user.id });
  if (!wl) wl = await Wishlist.create({ user: req.user.id, products: [] });

  const idx = wl.products.map(String).indexOf(productId);
  let added;
  if (idx >= 0) { wl.products.splice(idx, 1); added = false; }
  else { wl.products.push(productId); added = true; }
  await wl.save();

  res.status(200).json({ status: 'success', data: { added, count: wl.products.length } });
});