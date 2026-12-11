const mongoose = require("mongoose");
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");

const connectDB = require("./config/db");
const apiRoutes = require("./routes/api");
const authRoutes = require("./routes/auth");
const { requireAuthentication } = require("./utils/auth");
const DocumentCounter = require("./models/DocumentCounter");

const app = express();
app.set("trust proxy", 1);

const allowedOrigin = process.env.CLIENT_URL?.trim();

app.use(helmet());

app.use(
  cors({
    origin(origin, callback) {
      callback(null, !origin || origin === allowedOrigin);
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  })
);

app.use(express.json({ limit: "8mb" }));
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 200,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (req, res) =>
    res.status(429).json({ success: false, message: "Too many requests" }),
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (req, res) =>
    res.status(429).json({ success: false, message: "Too many login attempts" }),
});

app.use("/api", apiLimiter);

app.use("/api/auth", loginLimiter, authRoutes);

app.get("/api/health", async (req, res, next) => {
  try {
    await connectDB();
    res.status(200).json({
      success: true,
      message: "NO LIMITS DOCS API is running",
      database: mongoose.connection.readyState === 1 ? "Connected" : "Disconnected",
    });
  } catch (error) {
    next(error);
  }
});

let documentCounterInitialization;
const initializeDatabase = async (req, res, next) => {
  try {
    await connectDB();
    if (!documentCounterInitialization) {
      documentCounterInitialization = DocumentCounter.init().catch((error) => {
        documentCounterInitialization = null;
        throw error;
      });
    }
    await documentCounterInitialization;
    next();
  } catch (error) {
    next(error);
  }
};

app.use("/api", requireAuthentication, initializeDatabase, apiRoutes);

// Route inconnue
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Gestion des erreurs
app.use((err, req, res, _next) => {
  console.error("API request failed:", err.message);

  res.status(err.status || 500).json({
    success: false,
    message:
      err.status === 503
        ? "Service temporarily unavailable"
        : process.env.NODE_ENV === "production"
        ? "Internal server error"
        : err.message,
  });
});

module.exports = app;
