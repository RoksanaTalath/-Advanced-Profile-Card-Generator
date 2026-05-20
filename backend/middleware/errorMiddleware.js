/**
 * middleware/errorMiddleware.js
 * ─────────────────────────────────────────────
 * Centralized error handling for the Express app.
 * Two middleware functions:
 *   1. notFound   — catches requests to undefined routes (404)
 *   2. errorHandler — handles all thrown/passed errors
 */

/**
 * notFound
 * Called when no route matches the incoming request.
 * Creates a 404 error and passes it to errorHandler.
 */
const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  res.status(404);
  next(error); // Pass to errorHandler below
};

/**
 * errorHandler
 * Global error handler — must have 4 parameters for Express to recognize it.
 * Catches errors thrown anywhere in the app (controllers, middleware, etc.)
 */
const errorHandler = (err, req, res, next) => {
  // If status is still 200 (no explicit status set), default to 500
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;

  // Log full error in development only
  if (process.env.NODE_ENV !== "production") {
    console.error(`\n❌ Error [${statusCode}]: ${err.message}`);
    console.error(err.stack);
  }

  // Handle Mongoose duplicate key errors (code 11000)
  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "A profile with this ID already exists. Please try again.",
      error: "DUPLICATE_KEY",
    });
  }

  // Handle Mongoose validation errors
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(422).json({
      success: false,
      message: "Database validation failed.",
      errors: messages,
    });
  }

  // Generic error response
  res.status(statusCode).json({
    success: false,
    message: err.message || "Internal Server Error",
    // Only include stack trace in development
    ...(process.env.NODE_ENV !== "production" && { stack: err.stack }),
  });
};

module.exports = { notFound, errorHandler };
