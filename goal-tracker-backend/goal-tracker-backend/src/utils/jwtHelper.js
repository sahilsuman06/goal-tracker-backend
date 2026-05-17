const jwt = require("jsonwebtoken");
const JWT_CONFIG = require("../config/jwt");

/**
 * JWT Helper Utilities
 *
 * All token operations go through here.
 * Controllers and middleware never call jsonwebtoken directly.
 */

/**
 * Signs an access token with the user's id and role.
 * @param {object} payload - { id, role }
 * @returns {string} signed JWT
 */
const signAccessToken = (payload) => {
  return jwt.sign(payload, JWT_CONFIG.secret, {
    expiresIn: JWT_CONFIG.expiresIn,
  });
};

/**
 * Signs a refresh token.
 * @param {object} payload - { id }
 * @returns {string} signed JWT
 */
const signRefreshToken = (payload) => {
  return jwt.sign(payload, JWT_CONFIG.refreshSecret, {
    expiresIn: JWT_CONFIG.refreshExpiresIn,
  });
};

/**
 * Verifies an access token.
 * @param {string} token
 * @returns {object} decoded payload
 * @throws JsonWebTokenError | TokenExpiredError
 */
const verifyAccessToken = (token) => {
  return jwt.verify(token, JWT_CONFIG.secret);
};

/**
 * Verifies a refresh token.
 * @param {string} token
 * @returns {object} decoded payload
 */
const verifyRefreshToken = (token) => {
  return jwt.verify(token, JWT_CONFIG.refreshSecret);
};

/**
 * Generates both tokens at once — used at login/register.
 * @param {object} payload - { id, role }
 * @returns {{ accessToken, refreshToken }}
 */
const generateTokenPair = (payload) => ({
  accessToken: signAccessToken(payload),
  refreshToken: signRefreshToken({ id: payload.id }),
});

module.exports = {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  generateTokenPair,
};
