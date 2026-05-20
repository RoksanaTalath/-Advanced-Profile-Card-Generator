/**
 * config/db.js
 * ─────────────────────────────────────────────
 * MongoDB connection using Mongoose.
 * If MONGODB_URI is not set, the app runs in
 * "in-memory" mode (data stored per-session).
 */

const mongoose = require("mongoose");

let isConnected = false;

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  // If no URI is provided, skip DB connection (app works without it)
  if (!uri) {
    console.log("⚠️  No MONGODB_URI found — running without database.");
    console.log("   Profiles will be stored in memory (lost on restart).");
    return;
  }

  try {
    const conn = await mongoose.connect(uri, {
      // These options suppress deprecation warnings
      serverSelectionTimeoutMS: 5000,
    });

    isConnected = true;
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    console.log("   Falling back to in-memory storage.");
    // Don't crash the server — just log the error
  }
};

module.exports = connectDB;
module.exports.isConnected = () => isConnected;
