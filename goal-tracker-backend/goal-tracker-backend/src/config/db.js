const { PrismaClient } = require("@prisma/client");

// ─────────────────────────────────────────────
//  Prisma Singleton
//  Prevents creating multiple PrismaClient
//  instances during hot-reloads in development
// ─────────────────────────────────────────────

const globalForPrisma = globalThis;

const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "info", "warn", "error"]
        : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

/**
 * Verifies the database connection on server startup.
 * Call this in server.js before app.listen().
 */
const connectDB = async () => {
  try {
    await prisma.$connect();
    console.log("✅  Database connected via Prisma");
  } catch (error) {
    console.error("❌  Database connection failed:", error.message);
    throw error; // Bubble up so server.js can exit
  }
};

module.exports = { prisma, connectDB };
