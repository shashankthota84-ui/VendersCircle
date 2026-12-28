// Part 3 (Pravallika) - Authentication, JWT & Authorization
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: 80,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    role: {
      type: String,
      enum: ['buyer', 'supplier', 'admin'],
      default: 'buyer',
    },
    businessName: {
      type: String,
      trim: true,
      default: '',
    },
    businessType: {
      type: String,
      trim: true,
      default: 'Small Business',
    },
    location: {
      type: String,
      trim: true,
      default: 'Bengaluru, Karnataka',
    },
    distanceKm: {
      type: Number,
      default: 15,
      min: 1,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    isSuspended: {
      type: Boolean,
      default: false,
    },
    rating: {
      type: Number,
      default: 4.5,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    completedOrders: {
      type: Number,
      default: 0,
      min: 0,
    },
    reliabilityScore: {
      type: Number,
      default: 94,
      min: 0,
      max: 100,
    },
    priceRange: {
      type: String,
      default: '₹30 - ₹500',
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: 600,
    },
    avatar: {
      type: String,
      default: '',
    },
    specialties: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' },
  }
);

userSchema.index({ role: 1, isVerified: 1 });
userSchema.index({ businessName: 'text', name: 'text', location: 'text' });

module.exports = mongoose.model('User', userSchema);
