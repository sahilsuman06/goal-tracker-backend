require("dotenv").config();

const app = require("./app");
const { connectDB } = require("./config/db");

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Verify database connection on boot
    await connectDB();

    app.listen(PORT, () => {
      console.log("─────────────────────────────────────────");
      console.log(`  🚀  Goal Tracker API is running`);
      console.log(`  🌍  http://localhost:${PORT}`);
      console.log(`  📦  ENV: ${process.env.NODE_ENV}`);
      console.log("─────────────────────────────────────────");
    });
  } catch (error) {
    console.error("❌  Failed to start server:", error.message);
    process.exit(1);
  }
};

// Handle unhandled promise rejections (e.g. DB query gone wrong)
process.on("unhandledRejection", (reason) => {
  console.error("UNHANDLED REJECTION:", reason);
  process.exit(1);
});

// Handle uncaught exceptions (e.g. null dereference)
process.on("uncaughtException", (error) => {
  console.error("UNCAUGHT EXCEPTION:", error);
  process.exit(1);
});

startServer();
