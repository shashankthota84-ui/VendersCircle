// Part 2 (Arjun) - Product CRUD APIs & MongoDB Integration
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    supplierId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: 120,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      enum: [
        'Grains & Pulses',
        'Fresh Vegetables',
        'Cooking Oils',
        'Spices & Herbs',
        'Dairy & Bakery',
        'Coffee & Beverages',
        'Eco Packaging',
        'Organic Produce',
      ],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: 1000,
    },
    unit: {
      type: String,
      required: [true, 'Unit is required'],
      trim: true,
      default: 'kg',
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [1, 'Price must be positive'],
    },
    minOrderQuantity: {
      type: Number,
      required: true,
      default: 25,
      min: [1, 'Minimum order quantity must be at least 1'],
    },
    stock: {
      type: Number,
      required: true,
      default: 500,
      min: [0, 'Stock cannot be negative'],
    },
    image: {
      type: String,
      default:
        'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' },
  }
);

productSchema.index({ supplierId: 1, category: 1 });
productSchema.index({ name: 'text', description: 'text', category: 'text' });

module.exports = mongoose.model('Product', productSchema);
