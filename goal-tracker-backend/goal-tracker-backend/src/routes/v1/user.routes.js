const express = require("express");
const authenticate         = require("../../middleware/authenticate");
const { authorize, ROLES } = require("../../middleware/authorize");
const UserController       = require("../../controllers/user.controller");

const router = express.Router();

/**
 * User Routes — /api/v1/users
 *
 * All routes require authentication.
 * Some routes are further restricted by role.
 *
 *   GET    /me          → Any authenticated user — get own profile
 *   PATCH  /me          → Any authenticated user — update own profile
 *
 *   GET    /            → Admin only — list all users
 *   GET    /:id         → Manager + Admin — view any user
 *   PATCH  /:id/role    → Admin only — change a user's role
 *   DELETE /:id         → Admin only — deactivate a user
 */

// "me" routes — no role restriction, just authentication
router.get("/me",   authenticate, UserController.getMe);
router.patch("/me", authenticate, UserController.updateMe);

// Admin / Manager routes
router.get(
  "/",
  authenticate,
  authorize(ROLES.ADMIN),
  UserController.getAllUsers
);

router.get(
  "/:id",
  authenticate,
  authorize(ROLES.MANAGER, ROLES.ADMIN),
  UserController.getUserById
);

router.patch(
  "/:id/role",
  authenticate,
  authorize(ROLES.ADMIN),
  UserController.updateUserRole
);

router.delete(
  "/:id",
  authenticate,
  authorize(ROLES.ADMIN),
  UserController.deleteUser
);

module.exports = router;
