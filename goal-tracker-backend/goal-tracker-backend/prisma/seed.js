/**
 * Prisma Seed Script
 *
 * Run: npm run db:seed
 *
 * Creates initial users for development/testing.
 * Add more seed data as models are added.
 */

const { PrismaClient } = require("@prisma/client");
// const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // TODO: Uncomment and expand when User model is ready

  // const adminPassword = await bcrypt.hash("Admin@123", 12);
  // const admin = await prisma.user.upsert({
  //   where:  { email: "admin@goaltracker.com" },
  //   update: {},
  //   create: {
  //     name:     "Super Admin",
  //     email:    "admin@goaltracker.com",
  //     password: adminPassword,
  //     role:     "ADMIN",
  //   },
  // });

  // const managerPassword = await bcrypt.hash("Manager@123", 12);
  // await prisma.user.upsert({
  //   where:  { email: "manager@goaltracker.com" },
  //   update: {},
  //   create: {
  //     name:     "Jane Manager",
  //     email:    "manager@goaltracker.com",
  //     password: managerPassword,
  //     role:     "MANAGER",
  //   },
  // });

  // const empPassword = await bcrypt.hash("Employee@123", 12);
  // await prisma.user.upsert({
  //   where:  { email: "employee@goaltracker.com" },
  //   update: {},
  //   create: {
  //     name:     "John Employee",
  //     email:    "employee@goaltracker.com",
  //     password: empPassword,
  //     role:     "EMPLOYEE",
  //   },
  // });

  console.log("✅ Seeding complete");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
