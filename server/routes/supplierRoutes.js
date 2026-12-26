// Part 3 - Backend Controllers & REST API Routes
const express = require('express');
const router = express.Router();
const { listSuppliers, getSupplierById } = require('../controllers/authController');
const { getSupplierReviews } = require('../controllers/reviewController');

router.get('/', listSuppliers);
router.get('/:id', getSupplierById);
router.get('/:id/reviews', getSupplierReviews);

module.exports = router;
