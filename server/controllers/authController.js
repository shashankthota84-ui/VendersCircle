// Part 3 (Pravallika) - Authentication, JWT & Authorization
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Product = require('../models/Product');
const Review = require('../models/Review');
const { ApiError } = require('../middleware/errorMiddleware');

const generateToken = (user) => {
  const secret = process.env.JWT_SECRET || 'vendorcircle_dev_jwt_secret_2026';
  return jwt.sign(
    { id: user._id, role: user.role },
    secret,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

const sanitizeUser = (user) => {
  const obj = typeof user.toObject === 'function' ? user.toObject() : { ...user };
  delete obj.password;
  return obj;
};

// POST /api/auth/register
const register = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      role,
      businessName,
      businessType,
      location,
      description,
    } = req.body;

    if (!name || !email || !password) {
      return next(new ApiError(400, 'Name, email, and password are required.'));
    }

    if (password.length < 6) {
      return next(new ApiError(400, 'Password must be at least 6 characters long.'));
    }

    const allowedRoles = ['buyer', 'supplier'];
    const assignedRole = allowedRoles.includes(role) ? role : 'buyer';

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return next(new ApiError(409, 'An account with this email already exists.'));
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      phone: phone || '',
      role: assignedRole,
      businessName: businessName?.trim() || `${name.trim()}'s ${assignedRole === 'supplier' ? 'Supply Co.' : 'Business'}`,
      businessType: businessType || (assignedRole === 'supplier' ? 'Wholesale Supplier' : 'Restaurant'),
      location: location || 'Bengaluru, Karnataka',
      description: description || '',
      isVerified: assignedRole === 'buyer', // suppliers require admin verification badge
    });

    const token = generateToken(user);

    res.status(201).json({
      success: true,
      message: 'Account registered successfully.',
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return next(new ApiError(400, 'Email and password are required.'));
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user) {
      return next(new ApiError(401, 'Invalid email or password.'));
    }

    if (user.isSuspended) {
      return next(new ApiError(403, 'Your account is suspended. Please contact admin.'));
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return next(new ApiError(401, 'Invalid email or password.'));
    }

    const token = generateToken(user);

    res.json({
      success: true,
      message: 'Login successful.',
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/auth/me
const getMe = async (req, res) => {
  res.json({
    success: true,
    user: req.user,
  });
};

// PUT /api/auth/profile
const updateProfile = async (req, res, next) => {
  try {
    const allowedFields = [
      'name',
      'phone',
      'businessName',
      'businessType',
      'location',
      'description',
      'priceRange',
      'avatar',
      'specialties',
    ];
    const updates = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password');

    res.json({
      success: true,
      message: 'Profile updated successfully.',
      user: updatedUser,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/forgot-password
const forgotPassword = async (req, res, next) => {
  try {
    const { email, newPassword } = req.body;
    if (!email) {
      return next(new ApiError(400, 'Email address is required.'));
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return next(new ApiError(404, 'No account found with that email address.'));
    }

    if (newPassword) {
      if (newPassword.length < 6) {
        return next(new ApiError(400, 'New password must be at least 6 characters.'));
      }
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(newPassword, salt);
      await user.save();
      return res.json({
        success: true,
        message: 'Password updated successfully. You can now sign in with your new password.',
      });
    }

    res.json({
      success: true,
      message: 'Account verified! Enter your new password below to reset access.',
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/suppliers
const listSuppliers = async (req, res, next) => {
  try {
    const { search, location, minRating, verifiedOnly } = req.query;
    const query = { role: 'supplier', isSuspended: false };

    if (verifiedOnly === 'true') {
      query.isVerified = true;
    }
    if (minRating) {
      query.rating = { $gte: Number(minRating) };
    }
    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }
    if (search) {
      query.$or = [
        { businessName: { $regex: search, $options: 'i' } },
        { name: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
        { specialties: { $regex: search, $options: 'i' } },
      ];
    }

    const suppliers = await User.find(query)
      .select('-password')
      .sort({ isVerified: -1, rating: -1, completedOrders: -1 });

    // Attach product count and sample products for each supplier
    const supplierIds = suppliers.map((s) => s._id);
    const products = await Product.find({
      supplierId: { $in: supplierIds },
      isActive: true,
    }).select('supplierId name category price unit');

    const enriched = suppliers.map((s) => {
      const sProducts = products.filter(
        (p) => p.supplierId.toString() === s._id.toString()
      );
      return {
        ...s.toObject(),
        productCount: sProducts.length,
        productsPreview: sProducts.slice(0, 4),
      };
    });

    res.json({
      success: true,
      count: enriched.length,
      suppliers: enriched,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/suppliers/:id
const getSupplierById = async (req, res, next) => {
  try {
    const supplier = await User.findOne({
      _id: req.params.id,
      role: 'supplier',
    }).select('-password');

    if (!supplier) {
      return next(new ApiError(404, 'Supplier not found.'));
    }

    const [products, reviews] = await Promise.all([
      Product.find({ supplierId: supplier._id, isActive: true }).sort({ createdAt: -1 }),
      Review.find({ supplierId: supplier._id })
        .populate('reviewerId', 'name businessName businessType location')
        .sort({ createdAt: -1 }),
    ]);

    res.json({
      success: true,
      supplier,
      products,
      reviews,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  forgotPassword,
  listSuppliers,
  getSupplierById,
};
