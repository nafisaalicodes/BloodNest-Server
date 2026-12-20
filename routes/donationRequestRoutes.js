import express from "express";

import {
  createDonationRequest,
  getAllDonationRequests,
  getSingleDonationRequest,
  updateDonationRequest,
  updateDonationRequestStatus,
  deleteDonationRequest,
} from "../controllers/donationRequestController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Public list of donation requests (filtered to pending on /donation-requests)
router.get("/", getAllDonationRequests);

// Private routes protected by BetterAuth JWT / session verification
router.post("/", authMiddleware, createDonationRequest);
router.get("/:id", authMiddleware, getSingleDonationRequest);
router.patch("/:id", authMiddleware, updateDonationRequest);
router.patch("/:id/status", authMiddleware, updateDonationRequestStatus);
router.delete("/:id", authMiddleware, deleteDonationRequest);

export default router;