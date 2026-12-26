// Part 2 - Database Models, Middleware & Scoring Utilities
const mongoose = require('mongoose');

const bidSchema = new mongoose.Schema(
  {
    groupOrderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'GroupOrder',
      required: true,
    },
    supplierId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    pricePerUnit: {
      type: Number,
      required: [true, 'Price per unit is required'],
      min: [1, 'Price must be positive'],
    },
    quantity: {
      type: Number,
      required: [true, 'Available quantity is required'],
      min: [1, 'Quantity must be at least 1'],
    },
    deliveryDays: {
      type: Number,
      required: [true, 'Delivery days is required'],
      min: [1, 'Delivery days must be at least 1'],
    },
    message: {
      type: String,
      trim: true,
      default: '',
      maxlength: 600,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: 400,
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'withdrawn'],
      default: 'pending',
    },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' },
  }
);

bidSchema.index({ groupOrderId: 1, supplierId: 1 });

module.exports = mongoose.model('Bid', bidSchema);
