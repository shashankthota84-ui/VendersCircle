// Part 1 (Rishi) - Server Setup, Configuration & Error Handling
require('dotenv').config();
const http = require('http');
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
  } catch (err) {
    console.error('[Server] Starting without live MongoDB connection:', err.message);
  }

  const server = http.createServer(app);
  server.listen(PORT, () => {
    console.log(`[VendorCircle] Express REST server listening on port ${PORT}`);
  });
};

startServer();
