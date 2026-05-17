const { sendForbidden } = require("../utils/response");

/**
 * ROLES Enum
 *
 * Single source of truth for all roles in the system.
 * Import this wherever you need role constants.
 */
const ROLES = Object.freeze({
  EMPLOYEE: "EMPLOYEE",
  MANAGER:  "MANAGER",
  ADMIN:    "ADMIN",
});

/**
 * authorize(...allowedRoles) — Role-Based Access Control (RBAC)
 *
 * Middleware factory — call it with one or more allowed roles.
 * MUST be used AFTER the `authenticate` middleware.
 *
 * Usage examples:
 *
 *   // Only admins
 *   router.delete("/users/:id", authenticate, authorize(ROLES.ADMIN), deleteUser);
 *
 *   // Managers and admins
 *   router.get("/reports", authenticate, authorize(ROLES.MANAGER, ROLES.ADMIN), getReports);
 *
 *   // All authenticated users
 *   router.get("/goals", authenticate, authorize(...Object.values(ROLES)), getGoals);
 */

const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      // Should never happen if authenticate runs first, but guard anyway
      return sendForbidden(res, "Authentication required before authorization");
    }

    if (!allowedRoles.includes(req.user.role)) {
      return sendForbidden(
        res,
        `Role '${req.user.role}' is not permitted to access this resource`
      );
    }

    next();
  };
};

module.exports = { authorize, ROLES };
