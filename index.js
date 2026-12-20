import "dotenv/config";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import User from "./models/User.js";
import DonationRequest from "./models/DonationRequest.js";
import Funding from "./models/Funding.js";
import userRoutes from "./routes/userRoutes.js";
import donationRequestRoutes from "./routes/donationRequestRoutes.js";
import fundingRoutes from "./routes/fundingRoutes.js";
import chatbotRoutes from "./routes/chatbotRoutes.js";
import { handleStripeWebhook } from "./controllers/fundingController.js";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./config/auth.js";
import authMiddleware from "./middleware/authMiddleware.js";
import roleMiddleware from "./middleware/roleMiddleware.js";
import jwtMiddleware from "./middleware/jwtMiddleware.js";


dotenv.config();

const app = express();

app.use(cors({
  origin: [
    "http://localhost:3000",
    "https://blood-nest-client-nafisa-ali.vercel.app"
  ],
  credentials: true,
}));

app.all("/api/auth/*splat", toNodeHandler(auth));
app.post(
  "/api/fundings/webhook",
  express.raw({ type: "application/json" }),
  handleStripeWebhook
);
app.use(express.json());

connectDB();
// User Routes
app.use("/api/users", userRoutes);
app.use("/api/donation-requests", donationRequestRoutes);
app.use("/api/fundings", fundingRoutes);
app.use("/api/chatbot", chatbotRoutes);

app.get("/api/private", authMiddleware, (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to BloodNest Private Route!",
    user: req.user,
  });
});

// Donor Only
app.get(
  "/api/donor-dashboard",
  authMiddleware,
  roleMiddleware("donor"),
  (req, res) => {
    res.json({
      success: true,
      message: "Welcome to Donor Dashboard!",
    });
  }
);

// Volunteer Only
app.get(
  "/api/volunteer-dashboard",
  authMiddleware,
  roleMiddleware("volunteer", "admin"),
  (req, res) => {
    res.json({
      success: true,
      message: "Welcome to Volunteer Dashboard!",
    });
  }
);

// Admin Only
app.get(
  "/api/admin-dashboard",
  authMiddleware,
  roleMiddleware("admin"),
  (req, res) => {
    res.json({
      success: true,
      message: "Welcome to Admin Dashboard!",
    });
  }
);
// JWT Protected Route
app.get(
  "/api/jwt-private",
  jwtMiddleware,
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "JWT Authentication Successful!",
      user: req.user,
    });
  }
);

// Donor Only Route
app.get(
  "/api/jwt-donor",
  jwtMiddleware,
  roleMiddleware("donor"),
  (req, res) => {
    res.json({
      success: true,
      message: "Welcome Donor!",
    });
  }
);

// Volunteer Only Route
app.get(
  "/api/jwt-volunteer",
  jwtMiddleware,
  roleMiddleware("volunteer", "admin"),
  (req, res) => {
    res.json({
      success: true,
      message: "Welcome Volunteer!",
    });
  }
);

// Admin Only Route
app.get(
  "/api/jwt-admin",
  jwtMiddleware,
  roleMiddleware("admin"),
  (req, res) => {
    res.json({
      success: true,
      message: "Welcome Admin!",
    });
  }
);

app.get("/", (req, res) => {
  res.send("BloodNest Server is Running!");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`BloodNest Server running on port ${PORT}`);
});