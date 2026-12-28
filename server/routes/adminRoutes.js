// Part 6 (Manivardhan) - Order Management, Admin & Real-time Communication
const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/adminController');
const { protect, requireRole } = require('../middleware/authMiddleware');

router.use(protect, requireRole('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/users', listUsers);
router.patch('/users/:id/suspend', toggleSuspendUser);
router.get('/suppliers', listSuppliersAdmin);
router.patch('/suppliers/:id/verify', verifySupplier);
router.get('/products', listProductsAdmin);
router.get('/orders', listOrdersAdmin);
router.get('/group-orders', listGroupOrdersAdmin);
router.get('/categories', getCategories);
router.get('/logs', getErrorLogs);

module.exports = router;
