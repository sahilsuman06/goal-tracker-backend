const { prisma } = require("../config/db");
const AppError   = require("../utils/AppError");

/**
 * User Service
 *
 * All user-related business logic and DB access lives here.
 * The safe user selector (no password) is defined once and reused everywhere.
 */

// Reusable Prisma select — never expose password to the API
const SAFE_USER_SELECT = {
  id:        true,
  name:      true,
  email:     true,
  role:      true,
  createdAt: true,
  updatedAt: true,
};

const UserService = {
  /** Find a user by their primary key */
  findById: async (id) => {
    // TODO:
    // const user = await prisma.user.findUnique({
    //   where: { id },
    //   select: SAFE_USER_SELECT,
    // });
    // if (!user) throw new AppError("User not found", 404);
    // return user;

    throw new AppError("User service not yet implemented", 501);
  },

  /** Find all users — supports pagination via query params */
  findAll: async ({ page = 1, limit = 20 } = {}) => {
    // TODO:
    // const skip = (page - 1) * limit;
    // const [users, total] = await prisma.$transaction([
    //   prisma.user.findMany({ skip, take: Number(limit), select: SAFE_USER_SELECT }),
    //   prisma.user.count(),
    // ]);
    // return { users, total, page: Number(page), limit: Number(limit) };

    throw new AppError("User service not yet implemented", 501);
  },

  /** Update own profile (name, etc.) */
  updateById: async (id, data) => {
    // TODO: Strip fields the user shouldn't be able to self-update (role, password here)
    // TODO: prisma.user.update(...)

    throw new AppError("User service not yet implemented", 501);
  },

  /** Admin: change a user's role */
  updateRole: async (id, role) => {
    // TODO: Validate role is a valid ROLES enum value
    // TODO: prisma.user.update({ where: { id }, data: { role } })

    throw new AppError("User service not yet implemented", 501);
  },

  /** Admin: soft-delete or hard-delete a user */
  deleteById: async (id) => {
    // TODO: prisma.user.delete({ where: { id } })
    // Consider soft-delete: update({ data: { deletedAt: new Date() } })

    throw new AppError("User service not yet implemented", 501);
  },
};

module.exports = UserService;
