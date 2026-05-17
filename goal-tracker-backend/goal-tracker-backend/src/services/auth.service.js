/**
 * auth.service.js
 * Path: src/services/auth.service.js
 *
 * All authentication business logic lives here.
 * Controllers call these methods — no DB access in controllers.
 *
 * Flow:
 *   1. Validate input
 *   2. Apply business rules (duplicate check, password hashing, etc.)
 *   3. Query the database via Prisma
 *   4. Generate tokens
 *   5. Return clean data (password is NEVER returned)
 */

const bcrypt = require("bcryptjs");

const { prisma }          = require("../config/db");
const { generateTokenPair, signAccessToken, verifyRefreshToken } = require("../utils/jwtHelper");
const AppError            = require("../utils/AppError");
const { validateRegisterInput, validateLoginInput } = require("../utils/validators");

// ─────────────────────────────────────────────
//  Constants
// ─────────────────────────────────────────────

// bcrypt salt rounds — 12 is the production-quality standard
// (higher = slower hash = harder to brute-force)
const SALT_ROUNDS = 12;

// Prisma select object — reused in every query to guarantee password
// is NEVER included in returned data
const SAFE_USER_SELECT = {
  id:        true,
  name:      true,
  email:     true,
  role:      true,
  createdAt: true,
  updatedAt: true,
  // password: false  ← intentionally omitted
};

// ─────────────────────────────────────────────
//  Service Methods
// ─────────────────────────────────────────────

const AuthService = {
  /**
   * register({ name, email, password, role? })
   *
   * Creates a new user account.
   * Returns tokens + safe user object.
   *
   * Throws AppError on:
   *   - Validation failure (400)
   *   - Duplicate email (409)
   */
  register: async ({ name, email, password, role }) => {
    // ── Step 1: Validate all input fields ───────────────────────────────────
    const validationError = validateRegisterInput({ name, email, password, role });
    if (validationError) {
      throw new AppError(validationError.message, 400);
    }

    // ── Step 2: Normalize inputs ─────────────────────────────────────────────
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedName  = name.trim();
    // Uppercase the role if provided, default to EMPLOYEE
    const normalizedRole  = role ? role.trim().toUpperCase() : "EMPLOYEE";

    // ── Step 3: Check for duplicate email ────────────────────────────────────
    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      throw new AppError(
        "An account with this email already exists. Please use a different email or log in.",
        409
      );
    }

    // ── Step 4: Hash password ─────────────────────────────────────────────────
    // bcrypt.hash is async — always await it
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    // ── Step 5: Create user in database ─────────────────────────────────────
    const newUser = await prisma.user.create({
      data: {
        name:     normalizedName,
        email:    normalizedEmail,
        password: hashedPassword,
        role:     normalizedRole,
      },
      select: SAFE_USER_SELECT, // Password excluded here at the DB query level
    });

    // ── Step 6: Generate JWT token pair ──────────────────────────────────────
    const tokens = generateTokenPair({
      id:   newUser.id,
      role: newUser.role,
    });

    return {
      user:         newUser,
      accessToken:  tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  },

  /**
   * login({ email, password })
   *
   * Authenticates an existing user.
   * Returns tokens + safe user object.
   *
   * Throws AppError on:
   *   - Validation failure (400)
   *   - User not found (401) — intentionally same message as wrong password
   *   - Wrong password (401) — intentionally same message as not found
   *     (prevents email enumeration attacks)
   */
  login: async ({ email, password }) => {
    // ── Step 1: Validate inputs ──────────────────────────────────────────────
    const validationError = validateLoginInput({ email, password });
    if (validationError) {
      throw new AppError(validationError.message, 400);
    }

    // ── Step 2: Find user by email (must include password for bcrypt compare) ─
    const normalizedEmail = email.trim().toLowerCase();

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      // Note: we intentionally do NOT use SAFE_USER_SELECT here because
      // we need the password field to compare. We strip it before returning.
    });

    // ── Step 3: Verify user exists ───────────────────────────────────────────
    // Use a generic message — don't reveal whether email or password was wrong
    if (!user) {
      throw new AppError("Invalid email or password", 401);
    }

    // ── Step 4: Compare password with stored hash ────────────────────────────
    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) {
      throw new AppError("Invalid email or password", 401);
    }

    // ── Step 5: Generate JWT token pair ──────────────────────────────────────
    const tokens = generateTokenPair({
      id:   user.id,
      role: user.role,
    });

    // ── Step 6: Return safe user (strip password manually) ───────────────────
    const { password: _removed, ...safeUser } = user;

    return {
      user:         safeUser,
      accessToken:  tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  },

  /**
   * getProfile(userId)
   *
   * Fetches the authenticated user's profile by their ID.
   * Used by the GET /profile protected route.
   *
   * Throws AppError on:
   *   - User not found (404) — e.g. deleted account but valid token still exists
   */
  getProfile: async (userId) => {
    const user = await prisma.user.findUnique({
      where:  { id: userId },
      select: SAFE_USER_SELECT,
    });

    if (!user) {
      throw new AppError(
        "User account not found. It may have been deleted.",
        404
      );
    }

    return user;
  },

  /**
   * refreshToken(token)
   *
   * Verifies the refresh token, looks up the user,
   * and issues a new access token.
   *
   * Throws AppError on:
   *   - Invalid/expired refresh token (401)
   *   - User not found (401)
   */
  refreshToken: async (token) => {
    if (!token) {
      throw new AppError("Refresh token is required", 400);
    }

    // Verify the refresh token signature and expiry
    let decoded;
    try {
      decoded = verifyRefreshToken(token);
    } catch (err) {
      if (err.name === "TokenExpiredError") {
        throw new AppError("Refresh token has expired — please log in again", 401);
      }
      throw new AppError("Invalid refresh token", 401);
    }

    // Confirm user still exists in DB
    const user = await prisma.user.findUnique({
      where:  { id: decoded.id },
      select: SAFE_USER_SELECT,
    });

    if (!user) {
      throw new AppError("User not found — please log in again", 401);
    }

    // Issue a fresh access token
    const newAccessToken = signAccessToken({ id: user.id, role: user.role });

    return { accessToken: newAccessToken, user };
  },
};

module.exports = AuthService;
