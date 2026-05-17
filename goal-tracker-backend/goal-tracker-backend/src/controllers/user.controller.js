const asyncHandler = require("../utils/asyncHandler");
const {
  sendSuccess,
  sendNoContent,
  sendNotFound,
} = require("../utils/response");
// const UserService = require("../services/user.service"); // ← wire up when ready

/**
 * User Controller
 *
 * Handles all /api/v1/users endpoints.
 * Role guards are applied at the route layer (user.routes.js),
 * so here we just handle request/response shaping.
 */

const UserController = {
  /** GET /api/v1/users/me */
  getMe: asyncHandler(async (req, res) => {
    // req.user is set by authenticate middleware
    // TODO: const user = await UserService.findById(req.user.id);
    // TODO: return sendSuccess(res, { data: user });

    return sendSuccess(res, { message: "getMe — stub ready ✅", userId: req.user?.id });
  }),

  /** PATCH /api/v1/users/me */
  updateMe: asyncHandler(async (req, res) => {
    // TODO: const updated = await UserService.updateById(req.user.id, req.body);
    // TODO: return sendSuccess(res, { data: updated, message: "Profile updated" });

    return sendSuccess(res, { message: "updateMe — stub ready ✅" });
  }),

  /** GET /api/v1/users — Admin only */
  getAllUsers: asyncHandler(async (req, res) => {
    // TODO: const users = await UserService.findAll(req.query);
    // TODO: return sendSuccess(res, { data: users });

    return sendSuccess(res, { message: "getAllUsers — stub ready ✅", data: [] });
  }),

  /** GET /api/v1/users/:id — Manager + Admin */
  getUserById: asyncHandler(async (req, res) => {
    // TODO: const user = await UserService.findById(req.params.id);
    // TODO: if (!user) throw new AppError("User not found", 404);
    // TODO: return sendSuccess(res, { data: user });

    return sendSuccess(res, { message: "getUserById — stub ready ✅", id: req.params.id });
  }),

  /** PATCH /api/v1/users/:id/role — Admin only */
  updateUserRole: asyncHandler(async (req, res) => {
    // TODO: const updated = await UserService.updateRole(req.params.id, req.body.role);
    // TODO: return sendSuccess(res, { data: updated, message: "Role updated" });

    return sendSuccess(res, { message: "updateUserRole — stub ready ✅" });
  }),

  /** DELETE /api/v1/users/:id — Admin only */
  deleteUser: asyncHandler(async (req, res) => {
    // TODO: await UserService.deleteById(req.params.id);
    // TODO: return sendNoContent(res);

    return sendNoContent(res);
  }),
};

module.exports = UserController;
