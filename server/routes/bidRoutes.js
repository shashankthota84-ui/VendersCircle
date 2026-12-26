// Part 3 - Backend Controllers & REST API Routes
const express = require('express');
const router = express.Router();
const {
  submitBid,
  getMyBids,
  updateBid,
  acceptBid,
} = require('../controllers/bidController');
const { protect, requireRole } = require('../middleware/authMiddleware');

router.post('/', protect, requireRole('supplier', 'admin'), submitBid);
router.get('/my', protect, requireRole('supplier', 'admin'), getMyBids);
router.put('/:id', protect, requireRole('supplier', 'admin'), updateBid);
router.post('/:id/accept', protect, requireRole('buyer', 'admin'), acceptBid);

module.exports = router;
