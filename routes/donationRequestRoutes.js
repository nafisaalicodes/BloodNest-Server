import express from "express";

import {
  createDonationRequest,
  getAllDonationRequests,
  getSingleDonationRequest,
  updateDonationRequest,
  updateDonationRequestStatus,
  deleteDonationRequest,
} from "../controllers/donationRequestController.js";

const router = express.Router();

router.post("/", createDonationRequest);
router.get("/", getAllDonationRequests);
router.get("/:id", getSingleDonationRequest);
router.patch("/:id", updateDonationRequest);
router.patch("/:id/status", updateDonationRequestStatus);
router.delete("/:id", deleteDonationRequest);

export default router;