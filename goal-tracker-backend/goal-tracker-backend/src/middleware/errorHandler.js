const AppError = require("../utils/AppError");

/**
 * notFound — Catches requests to routes that don't exist (404)
 *
 * Must be registered AFTER all valid routes in app.js.
 */
const notFound = (req, res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

/**
 * errorHandler — Global error formatter
 *
 * Handles both:
 *  - Operational errors (AppError instances we threw intentionally)
 *  - Unexpected errors (bugs, DB failures, etc.)
 *
 * Must be registered LAST in app.js (4-argument signature is required by Express).
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  // Default to 500 if no status code was set
  let statusCode = err.statusCode || 500;
  let message    = err.message || "Something went wrong";

  // ── Prisma / Database errors ──────────────────────────────────────────────

  // Unique constraint violation (e.g. duplicate email)
  if (err.code === "P2002") {
    statusCode = 409;
    message = `A record with this ${err.meta?.target?.join(", ")} already exists`;
  }

  // Record not found (e.g. findUniqueOrThrow)
  if (err.code === "P2025") {
    statusCode = 404;
    message = err.meta?.cause || "Record not found";
  }

  // ── JWT errors ────────────────────────────────────────────────────────────
  if (err.name === "JsonWebTokenError")  { statusCode = 401; message = "Invalid token"; }
  if (err.name === "TokenExpiredError")  { statusCode = 401; message = "Token expired";  }

  // ── Log non-operational errors in development ────────────────────────────
  if (process.env.NODE_ENV === "development" && !err.isOperational) {
    console.error("🔴 Unexpected Error:", err);
  }

  // ── Send response ─────────────────────────────────────────────────────────
  const response = { success: false, message };

  // Expose stack trace only in development for debugging
  if (process.env.NODE_ENV === "development") {
    response.stack = err.stack;
  }

  return res.status(statusCode).json(response);
};

module.exports = { notFound, errorHandler };
