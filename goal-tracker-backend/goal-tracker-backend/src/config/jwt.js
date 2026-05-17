/**
 * JWT Configuration
 *
 * Centralises all token settings so every part of the app
 * reads from one place — easy to update without hunting files.
 */

const JWT_CONFIG = {
  // Access token — short-lived, used in Authorization header
  secret: process.env.JWT_SECRET,
  expiresIn: process.env.JWT_EXPIRES_IN || "7d",

  // Refresh token — long-lived, used to issue new access tokens
  refreshSecret: process.env.JWT_REFRESH_SECRET,
  refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "30d",
};

// Fail loudly in production if secrets are not set
if (
  process.env.NODE_ENV === "production" &&
  (!JWT_CONFIG.secret || !JWT_CONFIG.refreshSecret)
) {
  throw new Error("JWT_SECRET and JWT_REFRESH_SECRET must be set in production");
}

module.exports = JWT_CONFIG;
