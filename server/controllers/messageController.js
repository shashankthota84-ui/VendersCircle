// Part 3 - Backend Controllers & REST API Routes
const mongoose = require('mongoose');
const Message = require('../models/Message');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { createAndEmitNotification } = require('../services/notificationService');

// GET /api/messages/conversations
const getConversations = async (req, res, next) => {
  try {
    const myId = new mongoose.Types.ObjectId(req.user._id);

    const messages = await Message.find({
      $or: [{ senderId: myId }, { receiverId: myId }],
    })
      .sort({ createdAt: -1 })
      .populate('senderId', 'name businessName role location isVerified')
      .populate('receiverId', 'name businessName role location isVerified');

    const convMap = new Map();

    for (const msg of messages) {
      if (!msg.senderId || !msg.receiverId) continue;
      const isMeSender = msg.senderId._id.toString() === myId.toString();
      const peer = isMeSender ? msg.receiverId : msg.senderId;
      const peerId = peer._id.toString();

      if (!convMap.has(peerId)) {
        convMap.set(peerId, {
          peer,
          lastMessage: msg.message,
          lastMessageAt: msg.createdAt,
          unreadCount: 0,
        });
      }
      if (!isMeSender && !msg.read) {
        convMap.get(peerId).unreadCount += 1;
      }
    }

    // If user has no messages yet, suggest verified suppliers or buyers so chat isn't dead
    if (convMap.size === 0) {
      const targetRole = req.user.role === 'supplier' ? 'buyer' : 'supplier';
      const suggested = await User.find({
        role: targetRole,
        isSuspended: false,
        _id: { $ne: myId },
      })
        .select('name businessName role location isVerified')
        .limit(5);

      for (const peer of suggested) {
        convMap.set(peer._id.toString(), {
          peer,
          lastMessage: 'Start a conversation',
          lastMessageAt: null,
          unreadCount: 0,
        });
      }
    }

    res.json({
      success: true,
      conversations: Array.from(convMap.values()),
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/messages?peerId=...&groupOrderId=...
const getMessages = async (req, res, next) => {
  try {
    const { peerId, groupOrderId } = req.query;
    const query = {};

    if (peerId) {
      query.$or = [
        { senderId: req.user._id, receiverId: peerId },
        { senderId: peerId, receiverId: req.user._id },
      ];
    } else {
      query.$or = [{ senderId: req.user._id }, { receiverId: req.user._id }];
    }

    if (groupOrderId) {
      query.groupOrderId = groupOrderId;
    }

    const messages = await Message.find(query)
      .populate('senderId', 'name businessName role')
      .populate('receiverId', 'name businessName role')
      .sort({ createdAt: 1 });

    // Mark incoming messages as read
    if (peerId) {
      await Message.updateMany(
        { senderId: peerId, receiverId: req.user._id, read: false },
        { $set: { read: true } }
      );
    }

    res.json({
      success: true,
      messages,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/messages
const sendMessage = async (req, res, next) => {
  try {
    const { receiverId, message, groupOrderId } = req.body;
    if (!receiverId || !message?.trim()) {
      return next(new ApiError(400, 'Receiver and message text are required.'));
    }

    const receiver = await User.findById(receiverId);
    if (!receiver) {
      return next(new ApiError(404, 'Recipient not found.'));
    }

    const msg = await Message.create({
      senderId: req.user._id,
      receiverId,
      groupOrderId: groupOrderId || null,
      message: message.trim(),
    });

    await msg.populate('senderId', 'name businessName role');
    await msg.populate('receiverId', 'name businessName role');

    const io = req.app.get('io');
    if (io) {
      io.to(`user:${receiverId}`).emit('message:new', msg);
      io.to(`user:${req.user._id}`).emit('message:new', msg);
    }

    await createAndEmitNotification(io, {
      userId: receiverId,
      type: 'new_message',
      title: 'New Message',
      message: `${req.user.businessName || req.user.name}: ${message.trim().slice(0, 80)}`,
      link: receiver.role === 'supplier' ? '/supplier/messages' : '/messages',
    });

    res.status(201).json({
      success: true,
      message: msg,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/messages/read
const markMessagesRead = async (req, res, next) => {
  try {
    const { peerId } = req.body;
    if (peerId) {
      await Message.updateMany(
        { senderId: peerId, receiverId: req.user._id, read: false },
        { $set: { read: true } }
      );
    }
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getConversations,
  getMessages,
  sendMessage,
  markMessagesRead,
};
