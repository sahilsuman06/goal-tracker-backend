const express = require("express");
const { authRateLimiter } = require("../../middleware/rateLimiter");
const authenticate         = require("../../middleware/authenticate");
const AuthController       = require("../../controllers/auth.controller");

const router = express.Router();

/**
 * Auth Routes — /api/v1/auth
 *
 * Public routes (no JWT required):
 *   POST  /register       → Create a new account
 *   POST  /login          → Returns access + refresh tokens
 *   POST  /refresh-token  → Exchange refresh token for new access token
 *
 * Protected routes (JWT required):
 *   POST  /logout         → Invalidate session / clear refresh token
 */

router.post("/register",      authRateLimiter, AuthController.register);
router.post("/login",         authRateLimiter, AuthController.login);
router.post("/refresh-token", authRateLimiter, AuthController.refreshToken);
//router.post("/logout",        authenticate,    AuthController.logout);
router.get("/profile", authenticate, AuthController.getProfile);

module.exports = router;
