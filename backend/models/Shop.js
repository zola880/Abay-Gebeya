// backend/models/Shop.js
const mongoose = require('mongoose');

const shopSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Please provide a shop name'],
      trim: true,
      maxlength: [100, 'Shop name cannot be more than 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Please provide a shop description'],
      maxlength: [1000, 'Description cannot be more than 1000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Please select a shop category'],
      // e.g., Fashion, Electronics, Groceries, Services
    },
    phone: {
      type: String,
      required: [true, 'Please provide a contact phone number'],
    },
    email: {
      type: String,
      required: [true, 'Please provide a contact email'],
      lowercase: true,
    },
    // Physical location in Bahir Dar
    address: {
      street: { type: String, required: true },
      city: { type: String, default: 'Bahir Dar' },
      subCity: { type: String }, // e.g., Kebele 01
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true,
      },
    },
    logo: {
      type: String,
      default: 'default_shop_logo.png',
    },
    coverImage: {
      type: String,
      default: 'default_shop_cover.png',
    },
    // CRITICAL: Approval Workflow
    approvalStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'suspended'],
      default: 'pending',
    },
    rejectionReason: {
      type: String,
      default: null,
    },
    // Business hours (optional for now, can be expanded)
    isOpen: {
      type: Boolean,
      default: true,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Geospatial index for finding shops near a customer in Bahir Dar
shopSchema.index({ location: '2dsphere' });

// Virtual populate for products belonging to this shop
shopSchema.virtual('products', {
  ref: 'Product',
  foreignField: 'shop',
  localField: '_id',
});

module.exports = mongoose.model('Shop', shopSchema);