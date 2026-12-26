// Part 3 - Backend Controllers & REST API Routes
const express = require('express');
const router = express.Router();
const {
  listGroupOrders,
  createGroupOrder,
  getGroupOrderById,
  joinGroupOrder,
  getGroupOrderBids,
} = require('../controllers/groupOrderController');
const { protect, optionalAuth, requireRole } = require('../middleware/authMiddleware');

router.get('/', optionalAuth, listGroupOrders);
router.post('/', protect, requireRole('buyer', 'admin'), createGroupOrder);
router.get('/:id', getGroupOrderById);
router.post('/:id/join', protect, requireRole('buyer', 'admin'), joinGroupOrder);
router.get('/:id/bids', getGroupOrderBids);

module.exports = router;
