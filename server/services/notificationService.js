// Part 6 - Order Management, Admin & Real-time Communication
const Notification = require('../models/Notification');

/**
 * Save a notification document in MongoDB
 */
const createNotification = async ({ userId, type, title, message, link = '' }) => {
  if (!userId) return null;

  return Notification.create({
    userId,
    type: type || 'general',
    title,
    message,
    link,
  });
};

module.exports = { createNotification };
