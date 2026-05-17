/**
 * asyncHandler — Wraps async controller functions
 *
 * Eliminates the need for try/catch in every controller.
 * Any thrown error (including AppError) is forwarded to
 * the errorHandler middleware via next(err).
 *
 * Usage:
 *   router.get("/", asyncHandler(async (req, res) => {
 *     const users = await UserService.getAll();
 *     sendSuccess(res, { data: users });
 *   }));
 */

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
