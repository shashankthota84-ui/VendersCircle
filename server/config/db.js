// Part 1 (Rishi) - Server Setup, Configuration & Error Handling
const mongoose = require('mongoose');
const dns = require('dns');

/**
 * Connect to MongoDB Atlas using MONGO_URI from environment variables.
 */
const connectDB = async (uriOverride) => {
  const mongoUri = uriOverride || process.env.MONGO_URI;

  if (!mongoUri || mongoUri.includes('<username>') || mongoUri.includes('<db_password>')) {
    console.warn(
      '[MongoDB] Warning: MONGO_URI is not configured with real MongoDB Atlas credentials. Update server/.env with your Atlas connection string.'
    );
    return null;
  }

  // Node.js c-ares SRV lookups on Windows can hit ECONNREFUSED on local DNS; use public resolvers for mongodb+srv
  if (mongoUri.startsWith('mongodb+srv://')) {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  }

  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 20000,
    });
    console.log(`[MongoDB] Connected successfully: ${conn.connection.host} (${conn.connection.name})`);
    return conn;
  } catch (error) {
    console.error(`[MongoDB] Connection failed: ${error.message}`);
    throw error;
  }
};

module.exports = connectDB;
