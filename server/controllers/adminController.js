// Part 6 (Manivardhan) - Order Management, Admin & Real-time Communication
const User = require('../models/User');
const Product = require('../models/Product');
const GroupOrder = require('../models/GroupOrder');
const Order = require('../models/Order');
const Bid = require('../models/Bid');
const ApiError = require('../utils/ApiError');
const { createNotification } = require('../services/notificationService');
const { readErrorLogs } = require('../utils/fileLogger');

// GET /api/admin/dashboard
const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalBuyers,
      totalSuppliers,
      verifiedSuppliers,
      activeGroups,
      totalGroupOrders,
      totalOrders,
      totalProducts,
      orders,
      groupOrders,
      suppliers,
    ] = await Promise.all([
      User.countDocuments({ role: { $ne: 'admin' } }),
      User.countDocuments({ role: 'buyer' }),
      User.countDocuments({ role: 'supplier' }),
      User.countDocuments({ role: 'supplier', isVerified: true }),
      GroupOrder.countDocuments({ status: { $in: ['open', 'bidding'] } }),
      GroupOrder.countDocuments(),
      Order.countDocuments(),
      Product.countDocuments(),
      Order.find().select('totalAmount orderStatus createdAt items'),
      GroupOrder.find().select('category status currentQuantity targetQuantity createdAt'),
      User.find({ role: 'supplier' })
        .select('businessName name rating completedOrders reliabilityScore isVerified')
        .sort({ completedOrders: -1, rating: -1 })
        .limit(6),
    ]);

    const totalTransactionValue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

    // Group purchases over time (by month/day label from actual DB dates)
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const timeSeriesMap = new Map();

    const addBucket = (date, field, value = 1) => {
      const d = new Date(date);
      const key = `${months[d.getMonth()]} ${d.getDate()}`;
      if (!timeSeriesMap.has(key)) {
        timeSeriesMap.set(key, { label: key, groupPurchases: 0, orders: 0, revenue: 0 });
      }
      timeSeriesMap.get(key)[field] += value;
    };

    groupOrders.forEach((g) => addBucket(g.createdAt, 'groupPurchases', 1));
    orders.forEach((o) => {
      addBucket(o.createdAt, 'orders', 1);
      addBucket(o.createdAt, 'revenue', o.totalAmount || 0);
    });

    // Top categories calculated from GroupOrders & Products
    const catMap = new Map();
    groupOrders.forEach((g) => {
      catMap.set(g.category, (catMap.get(g.category) || 0) + 1);
    });
    const topCategories = Array.from(catMap.entries()).map(([name, count]) => ({
      name,
      count,
    }));

    const supplierPerformance = suppliers.map((s) => ({
      name: s.businessName || s.name,
      rating: s.rating,
      completedOrders: s.completedOrders,
      reliability: s.reliabilityScore,
    }));

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalBuyers,
        totalSuppliers,
        verifiedSuppliers,
        activeGroups,
        totalGroupOrders,
        totalOrders,
        totalProducts,
        totalTransactionValue,
      },
      charts: {
        timeline: Array.from(timeSeriesMap.values()).slice(-10),
        topCategories,
        supplierPerformance,
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/users
const listUsers = async (req, res, next) => {
  try {
    const { search, role } = req.query;
    const query = {};
    if (role && role !== 'all') {
      query.role = role;
    }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { businessName: { $regex: search, $options: 'i' } },
      ];
    }

    const users = await User.find(query).select('-password').sort({ createdAt: -1 });
    res.json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/admin/users/:id/suspend
const toggleSuspendUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return next(new ApiError(404, 'User not found.'));
    }
    if (user.role === 'admin') {
      return next(new ApiError(400, 'Cannot suspend an admin account.'));
    }

    user.isSuspended = !user.isSuspended;
    await user.save();

    res.json({
      success: true,
      message: user.isSuspended ? 'User account suspended.' : 'User account reinstated.',
      user,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/suppliers
const listSuppliersAdmin = async (req, res, next) => {
  try {
    const { search, verified } = req.query;
    const query = { role: 'supplier' };

    if (verified === 'true') query.isVerified = true;
    if (verified === 'false') query.isVerified = false;
    if (search) {
      query.$or = [
        { businessName: { $regex: search, $options: 'i' } },
        { name: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
      ];
    }

    const suppliers = await User.find(query).select('-password').sort({ isVerified: 1, createdAt: -1 });
    res.json({
      success: true,
      count: suppliers.length,
      suppliers,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/admin/suppliers/:id/verify
const verifySupplier = async (req, res, next) => {
  try {
    const supplier = await User.findOne({ _id: req.params.id, role: 'supplier' }).select('-password');
    if (!supplier) {
      return next(new ApiError(404, 'Supplier not found.'));
    }

    supplier.isVerified = req.body.isVerified !== undefined ? Boolean(req.body.isVerified) : !supplier.isVerified;
    await supplier.save();

    if (supplier.isVerified) {
      await createNotification({
        userId: supplier._id,
        type: 'supplier_verified',
        title: 'Supplier Verification Completed',
        message: 'Congratulations! Your supplier profile has received the VendorCircle Verified badge.',
        link: '/supplier/profile',
      });
    }

    res.json({
      success: true,
      message: supplier.isVerified ? 'Supplier verified successfully.' : 'Supplier verification revoked.',
      supplier,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/products
const listProductsAdmin = async (req, res, next) => {
  try {
    const products = await Product.find()
      .populate('supplierId', 'name businessName location isVerified')
      .sort({ createdAt: -1 });

    res.json({ success: true, products });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/orders
const listOrdersAdmin = async (req, res, next) => {
  try {
    const orders = await Order.find()
      .populate('supplierId', 'name businessName')
      .populate('buyerId', 'name businessName')
      .populate('groupOrderId', 'product category')
      .sort({ createdAt: -1 });

    res.json({ success: true, orders });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/group-orders
const listGroupOrdersAdmin = async (req, res, next) => {
  try {
    const groupOrders = await GroupOrder.find()
      .populate('creatorId', 'name businessName')
      .sort({ createdAt: -1 });

    res.json({ success: true, groupOrders });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/categories
const getCategories = async (req, res, next) => {
  try {
    const products = await Product.find().select('category price');
    const map = new Map();
    for (const p of products) {
      const cur = map.get(p.category) || { name: p.category, productCount: 0, totalPrice: 0 };
      cur.productCount += 1;
      cur.totalPrice += p.price || 0;
      map.set(p.category, cur);
    }

    const categories = Array.from(map.values())
      .map((c) => ({
        name: c.name,
        productCount: c.productCount,
        avgPrice: Math.round(c.totalPrice / c.productCount),
      }))
      .sort((a, b) => b.productCount - a.productCount);

    res.json({ success: true, categories });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/logs (Reads error.log using fs.promises + Buffer)
const getErrorLogs = async (req, res, next) => {
  try {
    const logs = await readErrorLogs();
    res.json({ success: true, count: logs.length, logs });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  listUsers,
  toggleSuspendUser,
  listSuppliersAdmin,
  verifySupplier,
  listProductsAdmin,
  listOrdersAdmin,
  listGroupOrdersAdmin,
  getCategories,
  getErrorLogs,
};
