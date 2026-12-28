// Part 6 (Manivardhan) - Order Management, Admin & Real-time Communication
const express = require('express');
const router = express.Router();
const { createReview, getMyReviews } = require('../controllers/reviewController');
const { protect, requireRole } = require('../middleware/authMiddleware');

router.post('/', protect, requireRole('buyer', 'admin'), createReview);
router.get('/my', protect, getMyReviews);

module.exports = router;
