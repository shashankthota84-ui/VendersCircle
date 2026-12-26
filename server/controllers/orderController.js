// Part 3 - Backend Controllers & REST API Routes
const Order = require('../models/Order');
const { ORDER_STATUSES } = require('../models/Order');
const GroupOrder = require('../models/GroupOrder');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { createAndEmitNotification } = require('../services/notificationService');
const { streamOrdersAsCsv } = require('../utils/streamExport');

// GET /api/orders
const listOrders = async (req, res, next) => {
  try {
    const query = {};
    if (req.user.role === 'buyer') {
      // Show orders created by buyer OR from group orders they participate in
      const joinedGroups = await GroupOrder.find({
        'participants.userId': req.user._id,
      }).select('_id');
      const joinedIds = joinedGroups.map((g) => g._id);
      query.$or = [{ buyerId: req.user._id }, { groupOrderId: { $in: joinedIds } }];
    } else if (req.user.role === 'supplier') {
      query.supplierId = req.user._id;
    }

    const orders = await Order.find(query)
      .populate('supplierId', 'name businessName location phone rating isVerified')
      .populate('buyerId', 'name businessName location phone')
      .populate('groupOrderId', 'product category unit currentQuantity targetQuantity participants')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/orders/:id
const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('supplierId', 'name businessName location phone rating isVerified reliabilityScore')
      .populate('buyerId', 'name businessName location phone')
      .populate('groupOrderId', 'product category unit currentQuantity targetQuantity participants');

    if (!order) {
      return next(new ApiError(404, 'Order not found.'));
    }

    res.json({
      success: true,
      order,
      statuses: ORDER_STATUSES,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/orders (Direct order creation if needed)
const createOrder = async (req, res, next) => {
  try {
    const { supplierId, items, deliveryAddress, groupOrderId } = req.body;
    if (!supplierId || !items?.length || !deliveryAddress) {
      return next(new ApiError(400, 'Supplier, items, and delivery address are required.'));
    }

    const totalAmount = items.reduce(
      (sum, item) => sum + Number(item.quantity) * Number(item.pricePerUnit),
      0
    );

    const order = await Order.create({
      groupOrderId: groupOrderId || null,
      supplierId,
      buyerId: req.user._id,
      items,
      totalAmount,
      deliveryAddress,
      orderStatus: 'Order Created',
    });

    res.status(201).json({
      success: true,
      message: 'Order created successfully.',
      order,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/orders/:id/status
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status, note } = req.body;
    if (!ORDER_STATUSES.includes(status)) {
      return next(new ApiError(400, `Invalid order status. Allowed: ${ORDER_STATUSES.join(', ')}`));
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return next(new ApiError(404, 'Order not found.'));
    }

    if (
      req.user.role !== 'admin' &&
      order.supplierId.toString() !== req.user._id.toString()
    ) {
      return next(new ApiError(403, 'Only the assigned supplier or admin can update order status.'));
    }

    order.orderStatus = status;
    order.statusHistory.push({
      status,
      updatedAt: new Date(),
      note: note || `Status updated to ${status}`,
    });

    await order.save();

    if (status === 'Delivered') {
      await User.findByIdAndUpdate(order.supplierId, { $inc: { completedOrders: 1 } });
      if (order.groupOrderId) {
        await GroupOrder.findByIdAndUpdate(order.groupOrderId, { status: 'completed' });
      }
    }

    await order.populate('supplierId', 'name businessName location rating isVerified');
    await order.populate('buyerId', 'name businessName location');

    const io = req.app.get('io');
    if (io) {
      io.to(`user:${order.buyerId._id}`).emit('order:statusUpdated', order);
      if (order.groupOrderId) {
        io.to(`group:${order.groupOrderId}`).emit('order:statusUpdated', order);
      }
    }

    await createAndEmitNotification(io, {
      userId: order.buyerId._id,
      type: 'order_status',
      title: `Order ${status}`,
      message: `Your order for ${order.items?.[0]?.product || 'items'} is now "${status}".`,
      link: `/orders/${order._id}`,
    });

    res.json({
      success: true,
      message: `Order status updated to ${status}.`,
      order,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/orders/export (Streams orders as CSV using Node Readable + Transform streams)
const exportOrdersCsv = async (req, res, next) => {
  try {
    const query = {};
    if (req.user.role === 'buyer') {
      const joinedGroups = await GroupOrder.find({
        'participants.userId': req.user._id,
      }).select('_id');
      query.$or = [
        { buyerId: req.user._id },
        { groupOrderId: { $in: joinedGroups.map((g) => g._id) } },
      ];
    } else if (req.user.role === 'supplier') {
      query.supplierId = req.user._id;
    }

    const orders = await Order.find(query).sort({ createdAt: -1 }).lean();
    streamOrdersAsCsv(orders, res);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  listOrders,
  exportOrdersCsv,
  getOrderById,
  createOrder,
  updateOrderStatus,
};
