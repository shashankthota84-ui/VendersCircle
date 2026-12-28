// Part 2 (Arjun) - Product CRUD APIs & MongoDB Integration
const mongoose = require('mongoose');
const User = require('../models/User');
const GroupOrder = require('../models/GroupOrder');
const Order = require('../models/Order');

// GET /api/public/showcase
const getPublicShowcase = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json({
        success: true,
        isLiveDb: false,
        groupOrders: [],
        stats: null,
      });
    }

    const [groupOrders, buyerCount, suppliers, orders] = await Promise.all([
      GroupOrder.find({ status: { $in: ['open', 'bidding'] } })
        .populate('creatorId', 'businessName location')
        .sort({ createdAt: -1 })
        .limit(4),
      User.countDocuments({ role: 'buyer' }),
      User.find({ role: 'supplier' }).select('rating'),
      Order.find().select('totalAmount'),
    ]);

    const totalVolume = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const avgSupplierRating = suppliers.length
      ? Number(
          (
            suppliers.reduce((sum, s) => sum + (s.rating || 0), 0) / suppliers.length
          ).toFixed(1)
        )
      : 4.8;

    res.json({
      success: true,
      isLiveDb: true,
      groupOrders,
      stats: {
        businesses: buyerCount,
        suppliers: suppliers.length,
        totalVolume,
        avgRating: avgSupplierRating,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getPublicShowcase };
