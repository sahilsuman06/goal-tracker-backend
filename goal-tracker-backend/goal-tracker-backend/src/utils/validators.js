/**
 * validators.js
 * Path: src/utils/validators.js
 *
 * Pure validation functions used by AuthService before any DB call.
 * Returns { valid: true } or { valid: false, message: "..." }npm run dev
 */

const VALID_ROLES = ["EMPLOYEE", "MANAGER", "ADMIN"];

/**
 * Validates an email string.
 * Checks: present, is a string, matches basic RFC-5322-ish pattern.
 */
const isValidEmail = (email) => {
  if (!email || typeof email !== "string") return false;
  // Standard email regex — catches the vast majority of bad inputs
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
};

/**
 * Validates a password string.
 * Rules:
 *   - At least 8 characters
 *   - At least one uppercase letter
 *   - At least one lowercase letter
 *   - At least one digit
 *   - At least one special character
 */
const isValidPassword = (password) => {
  if (!password || typeof password !== "string") return false;
  const passwordRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&^#])[A-Za-z\d@$!%*?&^#]{8,}$/;
  return passwordRegex.test(password);
};

/**
 * Validates all fields for the register endpoint.
 * Returns the first validation error found, or null if everything is valid.
 *
 * @param {object} data - { name, email, password, role }
 * @returns {{ field: string, message: string } | null}
 */
const validateRegisterInput = ({ name, email, password, role }) => {
  // ── Required fields ──────────────────────────────────────────────────────
  if (!name || typeof name !== "string" || name.trim().length === 0) {
    return { field: "name", message: "Name is required" };
  }
  if (name.trim().length < 2) {
    return { field: "name", message: "Name must be at least 2 characters" };
  }
  if (name.trim().length > 100) {
    return { field: "name", message: "Name must not exceed 100 characters" };
  }

  if (!email) {
    return { field: "email", message: "Email is required" };
  }
  if (!isValidEmail(email)) {
    return { field: "email", message: "Please provide a valid email address" };
  }

  if (!password) {
    return { field: "password", message: "Password is required" };
  }
  if (!isValidPassword(password)) {
    return {
      field: "password",
      message:
        "Password must be at least 8 characters and contain uppercase, lowercase, number, and special character (@$!%*?&^#)",
    };
  }

  // ── Optional role — validate only if provided ────────────────────────────
  if (role !== undefined && role !== null && role !== "") {
    if (!VALID_ROLES.includes(role.toUpperCase())) {
      return {
        field: "role",
        message: `Role must be one of: ${VALID_ROLES.join(", ")}`,
      };
    }
  }

  return null; // All validations passed
};

/**
 * Validates all fields for the login endpoint.
 *
 * @param {object} data - { email, password }
 * @returns {{ field: string, message: string } | null}
 */
const validateLoginInput = ({ email, password }) => {
  if (!email) {
    return { field: "email", message: "Email is required" };
  }
  if (!isValidEmail(email)) {
    return { field: "email", message: "Please provide a valid email address" };
  }

  if (!password) {
    return { field: "password", message: "Password is required" };
  }
  // No strength check at login — just presence check
  if (typeof password !== "string" || password.length === 0) {
    return { field: "password", message: "Password is required" };
  }

  return null;
};

module.exports = {
  isValidEmail,
  isValidPassword,
  validateRegisterInput,
  validateLoginInput,
  VALID_ROLES,
};
