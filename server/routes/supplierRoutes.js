// Part 3 (Pravallika) - Authentication, JWT & Authorization
const express = require('express');
const router = express.Router();
const { listSuppliers, getSupplierById } = require('../controllers/authController');
const { getSupplierReviews } = require('../controllers/reviewController');

router.get('/', listSuppliers);
router.get('/:id', getSupplierById);
router.get('/:id/reviews', getSupplierReviews);

module.exports = router;
