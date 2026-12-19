import express from "express";

import {
  createFunding,
  getAllFundings,
  getSingleFunding,
  updateFundingStatus,
  deleteFunding,
  createPaymentIntent,
  confirmStripePayment,
} from "../controllers/fundingController.js";

import adminMiddleware from "../middleware/adminMiddleware.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

const allowAdminOrAuthenticated = (req, res, next) => {
  const adminKey = req.headers["x-admin-key"];
  if (adminKey && adminKey === process.env.ADMIN_API_KEY) {
    return next();
  }
  return authMiddleware(req, res, next);
};

// Stripe Payment Routes (Authenticated users)
router.post("/create-payment-intent", authMiddleware, createPaymentIntent);
router.post("/confirm-payment", authMiddleware, confirmStripePayment);

// Create Funding
router.post("/", createFunding);

// Get All Fundings (Admin key or Authenticated user)
router.get("/", allowAdminOrAuthenticated, getAllFundings);

// Get Single Funding
router.get("/:id", adminMiddleware, getSingleFunding);

// Update Funding Status
router.patch("/:id/status", adminMiddleware, updateFundingStatus);

// Delete Funding
router.delete("/:id", adminMiddleware, deleteFunding);

export default router;