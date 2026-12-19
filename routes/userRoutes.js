import express from "express";

import {
  registerUser,
  getAllUsers,
  getSingleUser,
  updateUser,
  updateUserRole,
  updateUserStatus,
  searchDonors,
} from "../controllers/userController.js";

import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();

// Public donor search
router.get("/search-donors", searchDonors);

// Register
router.post("/register", registerUser);

// Get all users (Admin only)
router.get("/", adminMiddleware, getAllUsers);

// Get single user (Admin only)
router.get("/:id", adminMiddleware, getSingleUser);

// Update profile (Temporary: Admin key required)
router.patch("/:id", adminMiddleware, updateUser);

// Update role (Admin only)
router.patch("/:id/role", adminMiddleware, updateUserRole);

// Block / Unblock (Admin only)
router.patch("/:id/status", adminMiddleware, updateUserStatus);

export default router;