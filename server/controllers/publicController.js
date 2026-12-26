// Part 3 - Backend Controllers & REST API Routes
const mongoose = require('mongoose');
const User = require('../models/User');
const GroupOrder = require('../models/GroupOrder');
const Order = require('../models/Order');
const Product = require('../models/Product');

// GET /api/public/showcase
const getPublicShowcase = async (req, res, next) => {
  try {
    // If MongoDB is not connected (e.g., before Atlas URI is set), return empty live flag gracefully
    if (mongoose.connection.readyState !== 1) {
      return res.json({
        success: true,
        isLiveDb: false,
        groupOrders: [],
        stats: null,
      });
    }

    const [groupOrders, buyerCount, supplierCount, orders, supplierRatings] = await Promise.all([
      GroupOrder.find({ status: { $in: ['open', 'bidding'] } })
        .populate('creatorId', 'businessName location')
        .sort({ createdAt: -1 })
        .limit(4),
      User.countDocuments({ role: 'buyer' }),
      User.countDocuments({ role: 'supplier' }),
      Order.find().select('totalAmount'),
      User.aggregate([
        { $match: { role: 'supplier' } },
        { $group: { _id: null, avgRating: { $avg: '$rating' } } },
      ]),
    ]);

    const totalVolume = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const avgSupplierRating = supplierRatings[0]?.avgRating
      ? Number(supplierRatings[0].avgRating.toFixed(1))
      : 4.8;

    res.json({
      success: true,
      isLiveDb: true,
      groupOrders,
      stats: {
        businesses: buyerCount,
        suppliers: supplierCount,
        totalVolume,
        avgRating: avgSupplierRating,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getPublicShowcase };
