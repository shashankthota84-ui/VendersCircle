// Part 4 - Realtime Socket.IO & Frontend Core UI Kit
const jwt = require('jsonwebtoken');

const onlineUsers = new Map(); // userId -> Set<socketId>

const setupSocket = (io) => {
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.query?.token;
      if (token) {
        const secret = process.env.JWT_SECRET || 'vendorcircle_dev_jwt_secret_2026';
        const decoded = jwt.verify(token, secret);
        socket.userId = decoded.id;
        socket.userRole = decoded.role;
      }
    } catch (_) {
      // Allow public listeners on marketplace rooms even if token is invalid/absent
    }
    next();
  });

  const emitOnlineUsers = () => {
    io.emit('users:online', Array.from(onlineUsers.keys()));
  };

  io.on('connection', (socket) => {
    const userId = socket.userId;

    if (userId) {
      socket.join(`user:${userId}`);
      if (!onlineUsers.has(userId)) {
        onlineUsers.set(userId, new Set());
      }
      onlineUsers.get(userId).add(socket.id);
      emitOnlineUsers();
    }

    socket.on('join:group', (groupOrderId) => {
      if (groupOrderId) {
        socket.join(`group:${groupOrderId}`);
      }
    });

    socket.on('leave:group', (groupOrderId) => {
      if (groupOrderId) {
        socket.leave(`group:${groupOrderId}`);
      }
    });

    socket.on('typing:start', ({ receiverId }) => {
      if (userId && receiverId) {
        io.to(`user:${receiverId}`).emit('typing:start', { senderId: userId });
      }
    });

    socket.on('typing:stop', ({ receiverId }) => {
      if (userId && receiverId) {
        io.to(`user:${receiverId}`).emit('typing:stop', { senderId: userId });
      }
    });

    socket.on('disconnect', () => {
      if (userId && onlineUsers.has(userId)) {
        const set = onlineUsers.get(userId);
        set.delete(socket.id);
        if (set.size === 0) {
          onlineUsers.delete(userId);
        }
        emitOnlineUsers();
      }
    });
  });

  return {
    getOnlineUserIds: () => Array.from(onlineUsers.keys()),
  };
};

module.exports = setupSocket;
