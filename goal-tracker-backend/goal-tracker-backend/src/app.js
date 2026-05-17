const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const corsOptions = require("./config/cors");
const rateLimiter = require("./middleware/rateLimiter");
const { notFound, errorHandler } = require("./middleware/errorHandler");
const v1Router = require("./routes/v1");

const app = express();

// ─────────────────────────────────────────────
//  SECURITY MIDDLEWARE
// ─────────────────────────────────────────────

// Sets secure HTTP response headers
app.use(helmet());

// CORS — configured in config/cors.js
app.use(cors(corsOptions));

// Global rate limiter — protect all routes
app.use(rateLimiter);

// ─────────────────────────────────────────────
//  REQUEST PARSING
// ─────────────────────────────────────────────

app.use(express.json({ limit: "10kb" }));        // Parse JSON body
app.use(express.urlencoded({ extended: true }));  // Parse URL-encoded body

// ─────────────────────────────────────────────
//  LOGGING
// ─────────────────────────────────────────────

if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// ─────────────────────────────────────────────
//  ROUTES
// ─────────────────────────────────────────────

// Health check — no auth required
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Goal Tracker API is healthy ✅",
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

// All versioned API routes live under /api/v1
app.use("/api/v1", v1Router);

// ─────────────────────────────────────────────
//  ERROR HANDLING (must be LAST)
// ─────────────────────────────────────────────

app.use(notFound);     // 404 for unmatched routes
app.use(errorHandler); // Centralized error formatter

module.exports = app;
