const rateLimit = require("express-rate-limit");

/**
 * Global Rate Limiter
 *
 * Limits each IP to N requests per window.
 * Values are read from .env so they're easy to tune per environment.
 *
 * For auth routes, consider a stricter limiter (see authRateLimiter below).
 */

const rateLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 min
  max:      parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  standardHeaders: true,   // Return `RateLimit-*` headers
  legacyHeaders:   false,  // Disable deprecated `X-RateLimit-*` headers
  message: {
    success: false,
    message: "Too many requests from this IP. Please try again later.",
  },
});

/**
 * Stricter limiter for sensitive endpoints (login, register, refresh-token).
 * Import and apply this directly on auth routes.
 *
 * Usage:
 *   router.post("/login", authRateLimiter, loginController);
 */
const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,                   // 10 attempts per window
  message: {
    success: false,
    message: "Too many login attempts. Please wait 15 minutes and try again.",
  },
});

module.exports = rateLimiter;
module.exports.authRateLimiter = authRateLimiter;
