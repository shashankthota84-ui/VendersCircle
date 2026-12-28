// Part 2 (Arjun) - Product CRUD APIs & MongoDB Integration
const express = require('express');
const router = express.Router();
const {
  listProducts,
  createProduct,
  getProductById,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');
const { protect, optionalAuth, requireRole } = require('../middleware/authMiddleware');

router.get('/', optionalAuth, listProducts);
router.post('/', protect, requireRole('supplier', 'admin'), createProduct);
router.get('/:id', getProductById);
router.put('/:id', protect, requireRole('supplier', 'admin'), updateProduct);
router.delete('/:id', protect, requireRole('supplier', 'admin'), deleteProduct);

module.exports = router;
