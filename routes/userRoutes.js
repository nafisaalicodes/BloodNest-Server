import express from "express";

import {
  registerUser,
  getAllUsers,
  getSingleUser,
  updateUser,
  updateUserRole,
  updateUserStatus,
  searchDonors,
  getAdminDashboardStats,
} from "../controllers/userController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

const allowAdminAccess = (req, res, next) => {
  const adminKey = req.headers["x-admin-key"];
  if (adminKey && adminKey === process.env.ADMIN_API_KEY) {
    return next();
  }
  return authMiddleware(req, res, (err) => {
    if (err) return next(err);
    return roleMiddleware("admin")(req, res, next);
  });
};

const allowAdminOrVolunteerAccess = (req, res, next) => {
  const adminKey = req.headers["x-admin-key"];
  if (adminKey && adminKey === process.env.ADMIN_API_KEY) {
    return next();
  }
  return authMiddleware(req, res, (err) => {
    if (err) return next(err);
    return roleMiddleware("admin", "volunteer")(req, res, next);
  });
};

// Public donor search
router.get("/search-donors", searchDonors);

// Admin / Volunteer dashboard overview stats
router.get("/dashboard-stats", allowAdminOrVolunteerAccess, getAdminDashboardStats);

// Register
router.post("/register", registerUser);

// Get all users (Admin only)
router.get("/", allowAdminAccess, getAllUsers);

// Get single user (Admin only)
router.get("/:id", allowAdminAccess, getSingleUser);

// Update profile (Admin key or Admin session)
router.patch("/:id", allowAdminAccess, updateUser);

// Update role (Admin only)
router.patch("/:id/role", allowAdminAccess, updateUserRole);

// Block / Unblock (Admin only)
router.patch("/:id/status", allowAdminAccess, updateUserStatus);

export default router;