// Part 6 (Manivardhan) - Order Management, Admin & Real-time Communication
const mongoose = require('mongoose');

const ORDER_STATUSES = [
  'Order Created',
  'Supplier Confirmed',
  'Processing',
  'Packed',
  'Shipped',
  'Delivered',
];

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: String, required: true },
    quantity: { type: Number, required: true },
    unit: { type: String, default: 'kg' },
    pricePerUnit: { type: Number, required: true },
  },
  { _id: false }
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ORDER_STATUSES,
      required: true,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
    note: {
      type: String,
      default: '',
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    groupOrderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'GroupOrder',
      default: null,
    },
    bidId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Bid',
      default: null,
    },
    supplierId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    buyerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    items: {
      type: [orderItemSchema],
      required: true,
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'refunded'],
      default: 'paid',
    },
    orderStatus: {
      type: String,
      enum: ORDER_STATUSES,
      default: 'Order Created',
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: () => [{ status: 'Order Created', updatedAt: new Date(), note: 'Order created via VendorCircle' }],
    },
    deliveryAddress: {
      type: String,
      required: true,
      trim: true,
    },
    estimatedDeliveryDays: {
      type: Number,
      default: 2,
    },
    hasReviewed: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' },
  }
);

orderSchema.index({ buyerId: 1, supplierId: 1, orderStatus: 1 });

module.exports = mongoose.model('Order', orderSchema);
module.exports.ORDER_STATUSES = ORDER_STATUSES;
