/**
 * ============================================================
 * Profile Card Generator - Express Server Entry Point
 * ============================================================
 * This is the main server file that bootstraps the Express app.
 * It connects to MongoDB (if configured), applies middleware,
 * registers routes, and starts listening for requests.
 */

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const dotenv = require("dotenv");

// Load environment variables from .env file
dotenv.config();

// Import route handlers
const profileRoutes = require("./routes/profileRoutes");

// Import error middleware (must be registered last)
const { errorHandler, notFound } = require("./middleware/errorMiddleware");

// Import DB connector (optional - wraps mongoose)
const connectDB = require("./config/db");

// ─────────────────────────────────────────
// Initialize Express Application
// ─────────────────────────────────────────
const app = express();
const PORT = process.env.PORT || 5000;

// ─────────────────────────────────────────
// Security & Utility Middleware
// ─────────────────────────────────────────

// helmet() adds security-related HTTP headers automatically
app.use(helmet());

// Enable CORS — allows the React frontend (on a different port) to talk to this API
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

// morgan logs every incoming HTTP request to the console (useful during dev)
app.use(morgan("dev"));

// Parse incoming JSON request bodies (req.body)
app.use(express.json({ limit: "10kb" }));

// Parse URL-encoded data (for form submissions)
app.use(express.urlencoded({ extended: true }));

// ─────────────────────────────────────────
// Health Check Route
// ─────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "🚀 Profile Card Generator API is running",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
    endpoints: {
      health: "GET /api/health",
      createProfile: "POST /api/profiles",
      getAllProfiles: "GET /api/profiles",
      getProfile: "GET /api/profiles/:id",
      deleteProfile: "DELETE /api/profiles/:id",
    },
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    status: "healthy",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || "development",
  });
});

// ─────────────────────────────────────────
// API Routes
// ─────────────────────────────────────────
// All profile-related routes are prefixed with /api/profiles
app.use("/api/profiles", profileRoutes);

// ─────────────────────────────────────────
// Error Handling Middleware (MUST be last)
// ─────────────────────────────────────────
app.use(notFound);   // Handle 404 - route not found
app.use(errorHandler); // Handle all other errors

// ─────────────────────────────────────────
// Start Server (with optional MongoDB)
// ─────────────────────────────────────────
const startServer = async () => {
  try {
    // Attempt MongoDB connection; server starts regardless
    await connectDB();

    app.listen(PORT, () => {
      console.log("\n✅ ==========================================");
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`📦 Environment: ${process.env.NODE_ENV || "development"}`);
      console.log(`📡 API Base: http://localhost:${PORT}/api`);
      console.log("==========================================\n");
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();

// Graceful shutdown on SIGTERM (for deployment platforms like Render/Railway)
process.on("SIGTERM", () => {
  console.log("🛑 SIGTERM received. Shutting down gracefully...");
  process.exit(0);
});
