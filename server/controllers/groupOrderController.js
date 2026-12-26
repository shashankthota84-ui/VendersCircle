// Part 3 - Backend Controllers & REST API Routes
const GroupOrder = require('../models/GroupOrder');
const Bid = require('../models/Bid');
const ApiError = require('../utils/ApiError');
const { scoreBids } = require('../utils/scoring');
const { createAndEmitNotification } = require('../services/notificationService');

// GET /api/group-orders
const listGroupOrders = async (req, res, next) => {
  try {
    const { search, category, status, location, mine, maxPrice, sort } = req.query;
    const query = {};

    if (category && category !== 'All') {
      query.category = category;
    }

    if (status && status !== 'All') {
      query.status = status;
    }

    if (location) {
      query.deliveryLocation = { $regex: location, $options: 'i' };
    }

    if (maxPrice) {
      query.targetPrice = { $lte: Number(maxPrice) };
    }

    if (mine === 'true' && req.user) {
      query.$or = [
        { creatorId: req.user._id },
        { 'participants.userId': req.user._id },
      ];
    }

    if (search) {
      const searchConditions = [
        { product: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
        { deliveryLocation: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
      if (query.$or) {
        query.$and = [{ $or: query.$or }, { $or: searchConditions }];
        delete query.$or;
      } else {
        query.$or = searchConditions;
      }
    }

    const sortOption =
      sort === 'price_asc'
        ? { targetPrice: 1 }
        : sort === 'price_desc'
        ? { targetPrice: -1 }
        : sort === 'deadline'
        ? { deadline: 1 }
        : { createdAt: -1 };

    const groupOrders = await GroupOrder.find(query)
      .populate('creatorId', 'name businessName businessType location rating')
      .populate('participants.userId', 'name businessName businessType location')
      .sort(sortOption);

    // Attach bid counts for quick marketplace badges
    const ids = groupOrders.map((g) => g._id);
    const bidCounts = await Bid.aggregate([
      { $match: { groupOrderId: { $in: ids } } },
      { $group: { _id: '$groupOrderId', count: { $sum: 1 } } },
    ]);
    const bidMap = new Map(bidCounts.map((b) => [b._id.toString(), b.count]));

    const enriched = groupOrders.map((g) => ({
      ...g.toObject(),
      bidCount: bidMap.get(g._id.toString()) || 0,
    }));

    res.json({
      success: true,
      count: enriched.length,
      groupOrders: enriched,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/group-orders
const createGroupOrder = async (req, res, next) => {
  try {
    const {
      product,
      category,
      unit,
      targetQuantity,
      initialQuantity,
      minContribution,
      targetPrice,
      deadline,
      deliveryLocation,
      description,
      image,
    } = req.body;

    if (!product || !category || !targetQuantity || !targetPrice || !deadline || !deliveryLocation) {
      return next(
        new ApiError(
          400,
          'Product, category, target quantity, target price, deadline, and delivery location are required.'
        )
      );
    }

    const qtyTarget = Number(targetQuantity);
    const creatorQty = Number(initialQuantity) || Number(minContribution) || Math.min(qtyTarget, Math.max(10, Math.round(qtyTarget * 0.25)));

    const groupOrder = await GroupOrder.create({
      creatorId: req.user._id,
      product: product.trim(),
      category,
      unit: unit || 'kg',
      targetQuantity: qtyTarget,
      currentQuantity: Math.min(qtyTarget, creatorQty),
      minContribution: Number(minContribution) || 10,
      targetPrice: Number(targetPrice),
      deadline: new Date(deadline),
      deliveryLocation: deliveryLocation.trim(),
      description: description || '',
      image:
        image ||
        'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80',
      participants: [
        {
          userId: req.user._id,
          businessName: req.user.businessName || req.user.name,
          quantity: Math.min(qtyTarget, creatorQty),
        },
      ],
      status: 'open',
    });

    await groupOrder.populate('creatorId', 'name businessName businessType location');
    await groupOrder.populate('participants.userId', 'name businessName businessType location');

    const io = req.app.get('io');
    if (io) {
      io.emit('group:created', groupOrder);
    }

    res.status(201).json({
      success: true,
      message: 'Group purchase created successfully!',
      groupOrder,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/group-orders/:id
const getGroupOrderById = async (req, res, next) => {
  try {
    const groupOrder = await GroupOrder.findById(req.params.id)
      .populate('creatorId', 'name businessName businessType location phone rating')
      .populate('participants.userId', 'name businessName businessType location')
      .populate('selectedBidId');

    if (!groupOrder) {
      return next(new ApiError(404, 'Group purchase not found.'));
    }

    const bids = await Bid.find({ groupOrderId: groupOrder._id }).populate(
      'supplierId',
      'name businessName location isVerified rating reliabilityScore completedOrders distanceKm phone'
    );

    const scoredBids = scoreBids(bids);

    res.json({
      success: true,
      groupOrder,
      bids: scoredBids,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/group-orders/:id/join
const joinGroupOrder = async (req, res, next) => {
  try {
    const { quantity } = req.body;
    const addQty = Number(quantity);

    if (!addQty || addQty <= 0) {
      return next(new ApiError(400, 'Please enter a valid contribution quantity.'));
    }

    const groupOrder = await GroupOrder.findById(req.params.id);
    if (!groupOrder) {
      return next(new ApiError(404, 'Group purchase not found.'));
    }

    if (!['open', 'bidding'].includes(groupOrder.status)) {
      return next(new ApiError(400, 'This group purchase is no longer accepting new members.'));
    }

    if (addQty < groupOrder.minContribution) {
      return next(
        new ApiError(
          400,
          `Minimum contribution is ${groupOrder.minContribution} ${groupOrder.unit}.`
        )
      );
    }

    const existingParticipant = groupOrder.participants.find(
      (p) => p.userId.toString() === req.user._id.toString()
    );

    if (existingParticipant) {
      existingParticipant.quantity += addQty;
    } else {
      groupOrder.participants.push({
        userId: req.user._id,
        businessName: req.user.businessName || req.user.name,
        quantity: addQty,
      });
    }

    groupOrder.currentQuantity += addQty;
    // Allow dynamic expansion when demand exceeds initial target!
    if (groupOrder.currentQuantity >= groupOrder.targetQuantity * 0.8 && groupOrder.status === 'open') {
      groupOrder.status = 'bidding';
    }

    await groupOrder.save();
    await groupOrder.populate('creatorId', 'name businessName businessType location phone');
    await groupOrder.populate('participants.userId', 'name businessName businessType location');

    const io = req.app.get('io');
    if (io) {
      io.to(`group:${groupOrder._id}`).emit('group:updated', groupOrder);
      io.emit('group:updated', groupOrder);
    }

    // Notify creator if joined by someone else
    if (groupOrder.creatorId._id.toString() !== req.user._id.toString()) {
      const pct = Math.min(100, Math.round((groupOrder.currentQuantity / groupOrder.targetQuantity) * 100));
      await createAndEmitNotification(io, {
        userId: groupOrder.creatorId._id,
        type: pct >= 85 ? 'group_almost_full' : 'group_joined',
        title: pct >= 85 ? 'Group Purchase Almost Full!' : 'New Business Joined Group',
        message: `${req.user.businessName || req.user.name} added ${addQty} ${groupOrder.unit} to ${groupOrder.product} (${pct}% filled).`,
        link: `/group-orders/${groupOrder._id}`,
      });
    }

    res.json({
      success: true,
      message: `Joined group purchase with ${addQty} ${groupOrder.unit}.`,
      groupOrder,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/group-orders/:id/bids
const getGroupOrderBids = async (req, res, next) => {
  try {
    const groupOrder = await GroupOrder.findById(req.params.id);
    if (!groupOrder) {
      return next(new ApiError(404, 'Group purchase not found.'));
    }

    const bids = await Bid.find({ groupOrderId: req.params.id }).populate(
      'supplierId',
      'name businessName location isVerified rating reliabilityScore completedOrders distanceKm phone'
    );

    const scoredBids = scoreBids(bids);

    res.json({
      success: true,
      count: scoredBids.length,
      bids: scoredBids,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  listGroupOrders,
  createGroupOrder,
  getGroupOrderById,
  joinGroupOrder,
  getGroupOrderBids,
};
