import express from "express";

import {
  createFunding,
  getAllFundings,
  getSingleFunding,
  updateFundingStatus,
  deleteFunding,
} from "../controllers/fundingController.js";

import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();

// Create Funding
router.post("/", createFunding);

// Get All Fundings
router.get("/", adminMiddleware, getAllFundings);

// Get Single Funding
router.get("/:id", adminMiddleware, getSingleFunding);

// Update Funding Status
router.patch("/:id/status", adminMiddleware, updateFundingStatus);

// Delete Funding
router.delete("/:id", adminMiddleware, deleteFunding);

export default router;