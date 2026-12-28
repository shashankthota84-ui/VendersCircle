// Part 6 (Manivardhan) - Order Management, Admin & Real-time Communication
const express = require('express');
const router = express.Router();
const {
  listOrders,
  exportOrdersCsv,
  getOrderById,
  createOrder,
  updateOrderStatus,
} = require('../controllers/orderController');
const { protect, requireRole } = require('../middleware/authMiddleware');

router.get('/', protect, listOrders);
router.get('/export', protect, exportOrdersCsv);
router.post('/', protect, requireRole('buyer', 'admin'), createOrder);
router.get('/:id', protect, getOrderById);
router.patch('/:id/status', protect, requireRole('supplier', 'admin'), updateOrderStatus);

module.exports = router;
