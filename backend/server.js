
const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const screeningRoutes = require("./routes/screeningRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
  })
);
app.use(express.json());

// Screening routes
app.use("/api/screenings", screeningRoutes);

// Home route
app.get("/", (req, res) => {
  res.send("RetinaCare Backend is working!");
});

// Health API
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "RetinaCare backend is running successfully",
  });
});

// MongoDB connection
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("MongoDB connected successfully!");
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
  });

// Start server
app.listen(PORT, () => {
  console.log(`RetinaCare backend running at http://localhost:${PORT}`);
});
