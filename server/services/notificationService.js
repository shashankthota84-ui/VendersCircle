// Part 4 - Realtime Socket.IO & Frontend Core UI Kit
const Notification = require('../models/Notification');

/**
 * Create a persistent notification in MongoDB and emit realtime Socket.IO event
 */
const createAndEmitNotification = async (io, { userId, type, title, message, link = '' }) => {
  if (!userId) return null;

  const notification = await Notification.create({
    userId,
    type: type || 'general',
    title,
    message,
    link,
  });

  if (io) {
    io.to(`user:${userId.toString()}`).emit('notification:new', notification);
  }

  return notification;
};

module.exports = { createAndEmitNotification };
