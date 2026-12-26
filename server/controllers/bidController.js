// Part 3 - Backend Controllers & REST API Routes
const Bid = require('../models/Bid');
const GroupOrder = require('../models/GroupOrder');
const Order = require('../models/Order');
const ApiError = require('../utils/ApiError');
const { createAndEmitNotification } = require('../services/notificationService');

// POST /api/bids
const submitBid = async (req, res, next) => {
  try {
    const { groupOrderId, pricePerUnit, quantity, deliveryDays, message, notes } = req.body;

    if (!groupOrderId || !pricePerUnit || !quantity || !deliveryDays) {
      return next(
        new ApiError(400, 'Group order, price per unit, quantity, and delivery days are required.')
      );
    }

    const groupOrder = await GroupOrder.findById(groupOrderId);
    if (!groupOrder) {
      return next(new ApiError(404, 'Group purchase not found.'));
    }

    if (!['open', 'bidding'].includes(groupOrder.status)) {
      return next(new ApiError(400, 'Bidding is closed for this group purchase.'));
    }

    // Check if supplier already submitted a pending bid -> update or reject duplicate
    let bid = await Bid.findOne({
      groupOrderId,
      supplierId: req.user._id,
      status: 'pending',
    });

    if (bid) {
      bid.pricePerUnit = Number(pricePerUnit);
      bid.quantity = Number(quantity);
      bid.deliveryDays = Number(deliveryDays);
      bid.message = message || bid.message;
      bid.notes = notes || bid.notes;
      await bid.save();
    } else {
      bid = await Bid.create({
        groupOrderId,
        supplierId: req.user._id,
        pricePerUnit: Number(pricePerUnit),
        quantity: Number(quantity),
        deliveryDays: Number(deliveryDays),
        message: message || '',
        notes: notes || '',
      });
    }

    if (groupOrder.status === 'open') {
      groupOrder.status = 'bidding';
      await groupOrder.save();
    }

    await bid.populate(
      'supplierId',
      'name businessName location isVerified rating reliabilityScore completedOrders distanceKm'
    );

    const io = req.app.get('io');
    if (io) {
      io.to(`group:${groupOrder._id}`).emit('bid:new', { groupOrderId: groupOrder._id, bid });
      io.to(`user:${groupOrder.creatorId}`).emit('bid:new', { groupOrderId: groupOrder._id, bid });
    }

    // Notify creator & participants
    const notifyIds = new Set([
      groupOrder.creatorId.toString(),
      ...groupOrder.participants.map((p) => p.userId.toString()),
    ]);

    for (const uid of notifyIds) {
      await createAndEmitNotification(io, {
        userId: uid,
        type: 'new_bid',
        title: 'New Bid Received',
        message: `${req.user.businessName || req.user.name} submitted ₹${bid.pricePerUnit}/${groupOrder.unit} for your ${groupOrder.product} Group Purchase.`,
        link: `/group-orders/${groupOrder._id}`,
      });
    }

    res.status(201).json({
      success: true,
      message: 'Competitive bid submitted successfully.',
      bid,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/bids/my
const getMyBids = async (req, res, next) => {
  try {
    const bids = await Bid.find({ supplierId: req.user._id })
      .populate('groupOrderId', 'product category unit targetQuantity currentQuantity targetPrice deadline deliveryLocation status')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: bids.length,
      bids,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/bids/:id
const updateBid = async (req, res, next) => {
  try {
    const bid = await Bid.findById(req.params.id);
    if (!bid) {
      return next(new ApiError(404, 'Bid not found.'));
    }

    if (bid.supplierId.toString() !== req.user._id.toString()) {
      return next(new ApiError(403, 'You can only update your own bids.'));
    }

    if (bid.status !== 'pending') {
      return next(new ApiError(400, 'Only pending bids can be edited.'));
    }

    const { pricePerUnit, quantity, deliveryDays, message, notes } = req.body;
    if (pricePerUnit !== undefined) bid.pricePerUnit = Number(pricePerUnit);
    if (quantity !== undefined) bid.quantity = Number(quantity);
    if (deliveryDays !== undefined) bid.deliveryDays = Number(deliveryDays);
    if (message !== undefined) bid.message = message;
    if (notes !== undefined) bid.notes = notes;

    await bid.save();
    await bid.populate('groupOrderId', 'product category unit targetQuantity currentQuantity targetPrice deadline deliveryLocation status');

    res.json({
      success: true,
      message: 'Bid updated successfully.',
      bid,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/bids/:id/accept
const acceptBid = async (req, res, next) => {
  try {
    const bid = await Bid.findById(req.params.id).populate('supplierId', 'name businessName');
    if (!bid) {
      return next(new ApiError(404, 'Bid not found.'));
    }

    const groupOrder = await GroupOrder.findById(bid.groupOrderId);
    if (!groupOrder) {
      return next(new ApiError(404, 'Group purchase not found.'));
    }

    const isCreator = groupOrder.creatorId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isCreator && !isAdmin) {
      return next(new ApiError(403, 'Only the group organizer can select the winning supplier.'));
    }

    if (groupOrder.status === 'awarded' || groupOrder.status === 'completed') {
      return next(new ApiError(400, 'A supplier has already been selected for this group purchase.'));
    }

    // Update selected bid to accepted
    bid.status = 'accepted';
    await bid.save();

    // Reject all other bids on this group order
    await Bid.updateMany(
      { groupOrderId: groupOrder._id, _id: { $ne: bid._id } },
      { $set: { status: 'rejected' } }
    );

    // Update GroupOrder status
    groupOrder.status = 'awarded';
    groupOrder.selectedBidId = bid._id;
    await groupOrder.save();

    // Create Order
    const orderQty = Math.max(groupOrder.currentQuantity, groupOrder.targetQuantity);
    const actualQty = Math.min(bid.quantity, orderQty) || groupOrder.currentQuantity;
    const totalAmount = actualQty * bid.pricePerUnit;

    const order = await Order.create({
      groupOrderId: groupOrder._id,
      bidId: bid._id,
      supplierId: bid.supplierId._id,
      buyerId: groupOrder.creatorId,
      items: [
        {
          product: groupOrder.product,
          quantity: actualQty,
          unit: groupOrder.unit,
          pricePerUnit: bid.pricePerUnit,
        },
      ],
      totalAmount,
      paymentStatus: 'paid',
      orderStatus: 'Order Created',
      statusHistory: [
        {
          status: 'Order Created',
          updatedAt: new Date(),
          note: `Bid accepted from ${bid.supplierId.businessName || bid.supplierId.name}`,
        },
      ],
      deliveryAddress: req.body.deliveryAddress || groupOrder.deliveryLocation,
      estimatedDeliveryDays: bid.deliveryDays,
    });

    const io = req.app.get('io');
    if (io) {
      io.to(`group:${groupOrder._id}`).emit('bid:accepted', {
        groupOrderId: groupOrder._id,
        bidId: bid._id,
        orderId: order._id,
      });
      io.to(`user:${bid.supplierId._id}`).emit('order:created', order);
    }

    await createAndEmitNotification(io, {
      userId: bid.supplierId._id,
      type: 'bid_accepted',
      title: 'Supplier Selected — Bid Won!',
      message: `Your bid of ₹${bid.pricePerUnit}/${groupOrder.unit} for ${groupOrder.product} (${actualQty} ${groupOrder.unit}) was accepted!`,
      link: `/supplier/orders`,
    });

    res.json({
      success: true,
      message: 'Supplier selected successfully and order has been created.',
      bid,
      groupOrder,
      order,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  submitBid,
  getMyBids,
  updateBid,
  acceptBid,
};
