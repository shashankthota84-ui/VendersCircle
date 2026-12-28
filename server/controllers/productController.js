// Part 2 (Arjun) - Product CRUD APIs & MongoDB Integration
const Product = require('../models/Product');
const { ApiError } = require('../middleware/errorMiddleware');

// GET /api/products
const listProducts = async (req, res, next) => {
  try {
    const {
      search,
      category,
      supplierId,
      minPrice,
      maxPrice,
      location,
      minRating,
      mine,
      sort,
    } = req.query;

    const query = { isActive: true };

    if (mine === 'true' && req.user) {
      query.supplierId = req.user._id;
    } else if (supplierId) {
      query.supplierId = supplierId;
    }

    if (category && category !== 'All') {
      query.category = category;
    }

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
      ];
    }

    const sortOption =
      sort === 'price_asc' ? { price: 1 } : sort === 'price_desc' ? { price: -1 } : { createdAt: -1 };

    let products = await Product.find(query)
      .populate(
        'supplierId',
        'name businessName location rating isVerified reliabilityScore completedOrders'
      )
      .sort(sortOption);

    // Optional post-populate filters for supplier location / rating
    if (location) {
      const locRegex = new RegExp(location, 'i');
      products = products.filter((p) => p.supplierId && locRegex.test(p.supplierId.location));
    }

    if (minRating) {
      const minR = Number(minRating);
      products = products.filter((p) => p.supplierId && p.supplierId.rating >= minR);
    }

    res.json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/products
const createProduct = async (req, res, next) => {
  try {
    const {
      name,
      category,
      description,
      unit,
      price,
      minOrderQuantity,
      stock,
      image,
    } = req.body;

    if (!name || !category || !price) {
      return next(new ApiError(400, 'Product name, category, and price are required.'));
    }

    const product = await Product.create({
      supplierId: req.user._id,
      name: name.trim(),
      category,
      description: description || '',
      unit: unit || 'kg',
      price: Number(price),
      minOrderQuantity: Number(minOrderQuantity) || 25,
      stock: Number(stock) ?? 500,
      image:
        image ||
        'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80',
    });

    const populated = await product.populate(
      'supplierId',
      'name businessName location rating isVerified'
    );

    res.status(201).json({
      success: true,
      message: 'Product added to marketplace.',
      product: populated,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/products/:id
const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate(
      'supplierId',
      'name businessName location rating isVerified reliabilityScore completedOrders phone'
    );
    if (!product) {
      return next(new ApiError(404, 'Product not found.'));
    }
    res.json({
      success: true,
      product,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/products/:id
const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return next(new ApiError(404, 'Product not found.'));
    }

    if (
      req.user.role !== 'admin' &&
      product.supplierId.toString() !== req.user._id.toString()
    ) {
      return next(new ApiError(403, 'You can only edit your own products.'));
    }

    const updatable = [
      'name',
      'category',
      'description',
      'unit',
      'price',
      'minOrderQuantity',
      'stock',
      'image',
      'isActive',
    ];
    updatable.forEach((field) => {
      if (req.body[field] !== undefined) {
        product[field] = req.body[field];
      }
    });

    await product.save();
    await product.populate('supplierId', 'name businessName location rating isVerified');

    res.json({
      success: true,
      message: 'Product updated successfully.',
      product,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/products/:id
const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return next(new ApiError(404, 'Product not found.'));
    }

    if (
      req.user.role !== 'admin' &&
      product.supplierId.toString() !== req.user._id.toString()
    ) {
      return next(new ApiError(403, 'You can only delete your own products.'));
    }

    await Product.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Product deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  listProducts,
  createProduct,
  getProductById,
  updateProduct,
  deleteProduct,
};
