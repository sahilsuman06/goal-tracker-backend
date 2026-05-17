/**
 * AppError — Custom operational error class
 *
 * Throw this anywhere in the app to trigger the centralized
 * errorHandler middleware with a controlled HTTP status & message.
 *
 * Usage:
 *   throw new AppError("User not found", 404);
 *   throw new AppError("Invalid token", 401);
 */

class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);

    this.statusCode = statusCode;
    this.isOperational = true; // Distinguishes from unexpected crashes

    // Preserve stack trace (V8 only)
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
