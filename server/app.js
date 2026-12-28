// Part 1 (Rishi) - Server Setup, Configuration & Error Handling
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const User = require('./models/User');
const GroupOrder = require('./models/GroupOrder');
const Order = require('./models/Order');

const authRoutes = require('./routes/authRoutes');
const supplierRoutes = require('./routes/supplierRoutes');
const productRoutes = require('./routes/productRoutes');
const groupOrderRoutes = require('./routes/groupOrderRoutes');
const bidRoutes = require('./routes/bidRoutes');
const orderRoutes = require('./routes/orderRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const messageRoutes = require('./routes/messageRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// CORS & Built-in Express Middlewares (Modules 1, 3, 5)
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((u) => u.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const isTrustedOrigin = (origin = '') =>
  /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin) ||
  /^https:\/\/[a-z0-9-]+\.(vercel\.app|onrender\.com)$/i.test(origin);

app.use(
  cors({
    origin: (origin, callback) => {
      const cleanOrigin = (origin || '').replace(/\/+$/, '');
      if (!origin || allowedOrigins.includes(cleanOrigin) || isTrustedOrigin(cleanOrigin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

// Simple HTTP Request Logger Middleware (Module 5)
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    if (process.env.NODE_ENV !== 'test') {
      console.log(`[HTTP] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${Date.now() - start}ms)`);
    }
  });
  next();
});

// Root & Health check
app.get('/', (req, res) => {
  res.json({
    success: true,
    service: 'VendorCircle API',
    status: 'running',
    health: '/api/health',
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    service: 'VendorCircle API',
    status: 'healthy',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

// Public landing page showcase endpoint
app.get('/api/public/showcase', async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json({ success: true, isLiveDb: false, groupOrders: [], stats: null });
    }
    const [groupOrders, businesses, suppliers, orders] = await Promise.all([
      GroupOrder.find({ status: { $in: ['open', 'bidding'] } })
        .populate('creatorId', 'businessName location')
        .sort({ createdAt: -1 })
        .limit(4),
      User.countDocuments({ role: 'buyer' }),
      User.find({ role: 'supplier' }).select('rating'),
      Order.find().select('totalAmount'),
    ]);

    const totalVolume = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const avgRating = suppliers.length
      ? Number((suppliers.reduce((s, u) => s + (u.rating || 0), 0) / suppliers.length).toFixed(1))
      : 4.8;

    res.json({
      success: true,
      isLiveDb: true,
      groupOrders,
      stats: { businesses, suppliers: suppliers.length, totalVolume, avgRating },
    });
  } catch (error) {
    next(error);
  }
});

// Mount API routes (both /api/* and /* so missing /api suffix in client VITE_API_URL never 404s)
const apiRoutes = [
  ['/auth', authRoutes],
  ['/suppliers', supplierRoutes],
  ['/products', productRoutes],
  ['/group-orders', groupOrderRoutes],
  ['/bids', bidRoutes],
  ['/orders', orderRoutes],
  ['/reviews', reviewRoutes],
  ['/messages', messageRoutes],
  ['/notifications', notificationRoutes],
  ['/admin', adminRoutes],
];

for (const [routePath, routerHandler] of apiRoutes) {
  app.use(`/api${routePath}`, routerHandler);
  app.use(routePath, routerHandler);
}

// Error Handling (Module 5)
app.use(notFound);
app.use(errorHandler);

module.exports = app;
