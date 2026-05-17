/**
 * auth.controller.js
 * Path: src/controllers/auth.controller.js
 *
 * Thin layer — receives HTTP request, calls AuthService, sends response.
 * NO business logic here. NO direct DB calls here. NO password handling here.
 *
 * Each method uses asyncHandler so any thrown AppError is automatically
 * forwarded to the global errorHandler middleware in errorHandler.js.
 */

const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess, sendCreated } = require("../utils/response");
const AuthService = require("../services/auth.service");

const AuthController = {
  /**
   * POST /api/v1/auth/register
   *
   * Accepts: { name, email, password, role? }
   * Returns: 201 with { user, accessToken, refreshToken }
   *
   * Validation and duplicate-check happen inside AuthService.register().
   * Controller only pulls fields from body — never trusts extras.
   */
  register: asyncHandler(async (req, res) => {
    const { name, email, password, role } = req.body;

    const result = await AuthService.register({ name, email, password, role });

    return sendCreated(res, result, "Account created successfully");
  }),

  /**
   * POST /api/v1/auth/login
   *
   * Accepts: { email, password }
   * Returns: 200 with { user, accessToken, refreshToken }
   *
   * On wrong credentials: 401 "Invalid email or password"
   * (same message for both missing user and wrong password — prevents enumeration)
   */
  login: asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const result = await AuthService.login({ email, password });

    return sendSuccess(res, {
      message: "Logged in successfully",
      data:    result,
    });
  }),

  /**
   * GET /api/v1/auth/profile
   *
   * Protected — requires valid JWT (authenticate middleware runs first).
   * req.user is set by authenticate middleware: { id, role, iat, exp }
   *
   * Returns: 200 with { user } — never returns password
   */
  getProfile: asyncHandler(async (req, res) => {
    // req.user.id is set by the authenticate middleware
    const user = await AuthService.getProfile(req.user.id);

    return sendSuccess(res, {
      message: "Profile fetched successfully",
      data:    { user },
    });
  }),

  /**
   * POST /api/v1/auth/refresh-token
   *
   * Accepts: { refreshToken }
   * Returns: 200 with { accessToken, user }
   *
   * Used to get a new access token when the old one expires,
   * without requiring the user to log in again.
   */
  refreshToken: asyncHandler(async (req, res) => {
    const { refreshToken } = req.body;

    const result = await AuthService.refreshToken(refreshToken);

    return sendSuccess(res, {
      message: "Token refreshed successfully",
      data:    result,
    });
  }),
};

module.exports = AuthController;
