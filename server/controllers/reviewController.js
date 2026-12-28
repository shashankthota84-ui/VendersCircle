// Part 6 (Manivardhan) - Order Management, Admin & Real-time Communication
const Review = require('../models/Review');
const Order = require('../models/Order');
const User = require('../models/User');
const { ApiError } = require('../middleware/errorMiddleware');

// POST /api/reviews
const createReview = async (req, res, next) => {
  try {
    const { orderId, supplierId, rating, comment } = req.body;

    if (!orderId || !rating || !comment) {
      return next(new ApiError(400, 'Order, rating, and review comment are required.'));
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return next(new ApiError(404, 'Order not found.'));
    }

    const targetSupplierId = supplierId || order.supplierId;

    const existing = await Review.findOne({ orderId, reviewerId: req.user._id });
    if (existing) {
      return next(new ApiError(409, 'You have already reviewed this order.'));
    }

    const review = await Review.create({
      orderId,
      reviewerId: req.user._id,
      supplierId: targetSupplierId,
      rating: Number(rating),
      comment: comment.trim(),
    });

    order.hasReviewed = true;
    await order.save();

    // Recalculate supplier's average rating using standard Mongoose find()
    const supplierReviews = await Review.find({ supplierId: order.supplierId }).select('rating');
    if (supplierReviews.length > 0) {
      const totalRating = supplierReviews.reduce((sum, r) => sum + r.rating, 0);
      await User.findByIdAndUpdate(order.supplierId, {
        rating: Number((totalRating / supplierReviews.length).toFixed(1)),
        reviewCount: supplierReviews.length,
      });
    }

    await review.populate('reviewerId', 'name businessName businessType location');
    await review.populate('supplierId', 'name businessName');

    res.status(201).json({
      success: true,
      message: 'Thank you for reviewing the supplier!',
      review,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/suppliers/:id/reviews
const getSupplierReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ supplierId: req.params.id })
      .populate('reviewerId', 'name businessName businessType location')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: reviews.length,
      reviews,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/reviews/my
const getMyReviews = async (req, res, next) => {
  try {
    const query =
      req.user.role === 'supplier'
        ? { supplierId: req.user._id }
        : { reviewerId: req.user._id };

    const reviews = await Review.find(query)
      .populate('reviewerId', 'name businessName businessType location')
      .populate('supplierId', 'name businessName location rating')
      .populate('orderId', 'items totalAmount createdAt')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: reviews.length,
      reviews,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReview,
  getSupplierReviews,
  getMyReviews,
};
