// Part 3 - Backend Controllers & REST API Routes
const express = require('express');
const router = express.Router();
const {
  listOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
} = require('../controllers/orderController');
const { protect, requireRole } = require('../middleware/authMiddleware');

router.get('/', protect, listOrders);
router.post('/', protect, requireRole('buyer', 'admin'), createOrder);
router.get('/:id', protect, getOrderById);
router.patch('/:id/status', protect, requireRole('supplier', 'admin'), updateOrderStatus);

module.exports = router;
