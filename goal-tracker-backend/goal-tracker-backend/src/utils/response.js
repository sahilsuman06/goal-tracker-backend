/**
 * Centralized Response Utilities
 *
 * Every controller uses these helpers so the API surface is
 * 100% consistent — same shape whether success or error.
 *
 * Success shape:
 * {
 *   success: true,
 *   message: "...",
 *   data: { ... }
 * }
 *
 * Error shape:
 * {
 *   success: false,
 *   message: "...",
 *   errors: [ ... ]   ← optional validation details
 * }
 */

const sendSuccess = (res, { statusCode = 200, message = "Success", data = null } = {}) => {
  const payload = { success: true, message };
  if (data !== null) payload.data = data;
  return res.status(statusCode).json(payload);
};

const sendError = (res, { statusCode = 500, message = "Internal Server Error", errors = null } = {}) => {
  const payload = { success: false, message };
  if (errors) payload.errors = errors;
  return res.status(statusCode).json(payload);
};

// Shorthand helpers for the most common cases
const sendCreated  = (res, data, message = "Resource created successfully") =>
  sendSuccess(res, { statusCode: 201, message, data });

const sendNoContent = (res) => res.status(204).send();

const sendUnauthorized = (res, message = "Unauthorized — please log in") =>
  sendError(res, { statusCode: 401, message });

const sendForbidden = (res, message = "Forbidden — you don't have permission") =>
  sendError(res, { statusCode: 403, message });

const sendNotFound = (res, resource = "Resource") =>
  sendError(res, { statusCode: 404, message: `${resource} not found` });

const sendBadRequest = (res, message = "Bad request", errors = null) =>
  sendError(res, { statusCode: 400, message, errors });

module.exports = {
  sendSuccess,
  sendError,
  sendCreated,
  sendNoContent,
  sendUnauthorized,
  sendForbidden,
  sendNotFound,
  sendBadRequest,
};
