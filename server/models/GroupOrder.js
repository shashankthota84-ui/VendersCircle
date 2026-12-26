// Part 2 - Database Models, Middleware & Scoring Utilities
const mongoose = require('mongoose');

const participantSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    businessName: {
      type: String,
      trim: true,
      default: '',
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'Contribution quantity must be at least 1'],
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const groupOrderSchema = new mongoose.Schema(
  {
    creatorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    product: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    unit: {
      type: String,
      required: true,
      trim: true,
      default: 'kg',
    },
    targetQuantity: {
      type: Number,
      required: [true, 'Target quantity is required'],
      min: [1, 'Target quantity must be at least 1'],
    },
    currentQuantity: {
      type: Number,
      default: 0,
      min: 0,
    },
    minContribution: {
      type: Number,
      default: 10,
      min: 1,
    },
    targetPrice: {
      type: Number,
      required: [true, 'Target price is required'],
      min: [1, 'Target price must be positive'],
    },
    deadline: {
      type: Date,
      required: [true, 'Deadline is required'],
    },
    deliveryLocation: {
      type: String,
      required: [true, 'Delivery location is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: 1200,
    },
    image: {
      type: String,
      default:
        'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80',
    },
    participants: {
      type: [participantSchema],
      default: [],
    },
    status: {
      type: String,
      enum: ['open', 'bidding', 'awarded', 'completed', 'cancelled'],
      default: 'open',
    },
    selectedBidId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Bid',
      default: null,
    },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' },
  }
);

groupOrderSchema.index({ status: 1, category: 1, deadline: 1 });
groupOrderSchema.index({ product: 'text', description: 'text', deliveryLocation: 'text' });

module.exports = mongoose.model('GroupOrder', groupOrderSchema);
