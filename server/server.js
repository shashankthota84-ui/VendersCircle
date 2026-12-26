// Part 1 - Project Setup, Configuration & Seed Data
require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const app = require('./app');
const connectDB = require('./config/db');
const setupSocket = require('./sockets/socketHandler');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
  } catch (err) {
    console.error('[Server] Starting without live MongoDB connection:', err.message);
  }

  const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((u) => u.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: allowedOrigins,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
      credentials: true,
    },
  });

  setupSocket(io);
  app.set('io', io);

  server.listen(PORT, () => {
    console.log(`[VendorCircle] Express + Socket.IO server listening on port ${PORT}`);
  });
};

startServer();
