const express = require("express");

const authRoutes = require("./auth.routes");
const userRoutes = require("./user.routes");
// Future routes registered here — one line per feature:
// const goalRoutes    = require("./goal.routes");
// const reviewRoutes  = require("./review.routes");

const router = express.Router();

/**
 * API v1 Route Registry
 *
 * All routes are prefixed with /api/v1 (set in app.js).
 *
 * Full paths:
 *   POST   /api/v1/auth/register
 *   POST   /api/v1/auth/login
 *   GET    /api/v1/users/me
 *   ...
 */

router.use("/auth",  authRoutes);
router.use("/users", userRoutes);
// router.use("/goals",   goalRoutes);
// router.use("/reviews", reviewRoutes);

// V1 health ping (useful for load balancer checks)
router.get("/ping", (req, res) => {
  res.json({ success: true, message: "API v1 is alive 🏓" });
});

module.exports = router;
