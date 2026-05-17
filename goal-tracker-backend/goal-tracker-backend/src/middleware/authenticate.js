const { verifyAccessToken } = require("../utils/jwtHelper");
const { sendUnauthorized } = require("../utils/response");

/**
 * authenticate — Verifies the JWT in the Authorization header.
 *
 * On success  → attaches decoded user payload to req.user and calls next()
 * On failure  → responds with 401 Unauthorized
 *
 * Expected header:
 *   Authorization: Bearer <token>
 *
 * After this middleware, req.user contains:
 *   { id, role, iat, exp }
 */

const authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return sendUnauthorized(res, "No token provided — please log in");
    }

    const token = authHeader.split(" ")[1];

    const decoded = verifyAccessToken(token);
    req.user = decoded; // e.g. { id: "uuid", role: "EMPLOYEE" }

    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return sendUnauthorized(res, "Session expired — please log in again");
    }
    return sendUnauthorized(res, "Invalid token — please log in");
  }
};

module.exports = authenticate;
