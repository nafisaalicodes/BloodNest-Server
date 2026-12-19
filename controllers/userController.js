import mongoose from "mongoose";
import User from "../models/User.js";
import DonationRequest from "../models/DonationRequest.js";
import Funding from "../models/Funding.js";

function normalizeUserDoc(doc) {
  return {
    _id: String(doc._id || doc.id),
    name: doc.name || "BloodNest Member",
    email: doc.email || "",
    avatar: doc.image || doc.avatar || "",
    bloodGroup: doc.bloodGroup || "",
    district: doc.district || "",
    upazila: doc.upazila || "",
    role: doc.role || "donor",
    status: doc.status || "active",
    createdAt: doc.createdAt || null,
  };
}

async function fetchCombinedUsers() {
  const projection = {
    name: 1,
    email: 1,
    image: 1,
    avatar: 1,
    bloodGroup: 1,
    district: 1,
    upazila: 1,
    role: 1,
    status: 1,
    createdAt: 1,
  };

  const [betterAuthUsers, mongooseUsers] = await Promise.all([
    mongoose.connection?.db
      ? mongoose.connection.db
          .collection("user")
          .find({}, { projection })
          .sort({ createdAt: -1 })
          .toArray()
      : Promise.resolve([]),
    User.find().sort({ createdAt: -1 }).lean(),
  ]);

  const userMap = new Map();

  for (const doc of [...betterAuthUsers, ...mongooseUsers]) {
    const emailKey = (doc.email || "").toLowerCase();
    if (!emailKey) continue;
    if (!userMap.has(emailKey)) {
      userMap.set(emailKey, normalizeUserDoc(doc));
    }
  }

  return Array.from(userMap.values());
}

async function updateCombinedUserField(id, updateFields) {
  let updatedDoc = null;
  const authCollection = mongoose.connection?.db?.collection("user");

  if (authCollection) {
    const idCandidates = [{ id }];
    if (mongoose.Types.ObjectId.isValid(id)) {
      idCandidates.unshift({ _id: new mongoose.Types.ObjectId(id) });
    }
    idCandidates.push({ _id: id });

    const authResult = await authCollection.findOneAndUpdate(
      { $or: idCandidates },
      { $set: { ...updateFields, updatedAt: new Date() } },
      { returnDocument: "after" }
    );

    if (authResult) {
      updatedDoc = normalizeUserDoc(authResult);
    }
  }

  let mongooseUpdated = null;
  if (mongoose.Types.ObjectId.isValid(id)) {
    mongooseUpdated = await User.findByIdAndUpdate(id, updateFields, {
      new: true,
      runValidators: true,
    }).lean();
  }

  if (!mongooseUpdated && updatedDoc?.email) {
    mongooseUpdated = await User.findOneAndUpdate(
      { email: updatedDoc.email.toLowerCase() },
      updateFields,
      { new: true, runValidators: true }
    ).lean();
  }

  if (!updatedDoc && mongooseUpdated) {
    updatedDoc = normalizeUserDoc(mongooseUpdated);
  }

  return updatedDoc;
}

// 1. Register User
export const registerUser = async (req, res) => {
  try {
    const {
      name,
      email,
      avatar,
      bloodGroup,
      district,
      upazila,
    } = req.body;

    if (!name || !email || !bloodGroup || !district || !upazila) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required information",
      });
    }

    const existingUser = await User.findOne({
      email: email.toLowerCase(),
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "User already exists",
      });
    }

    const newUser = await User.create({
      name,
      email,
      avatar,
      bloodGroup,
      district,
      upazila,
    });

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: newUser,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// 2. Get All Users
export const getAllUsers = async (req, res) => {
  try {
    const users = await fetchCombinedUsers();

    res.status(200).json({
      success: true,
      totalUsers: users.length,
      data: users,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// 3. Get Single User
export const getSingleUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid User ID",
    });
  }
};


// 4. Update User Profile
export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;

    const allowedFields = [
      "name",
      "avatar",
      "bloodGroup",
      "district",
      "upazila",
    ];

    const updateData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided",
      });
    }

    const updatedUser = await User.findByIdAndUpdate(
      id,
      updateData,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};


// 5. Update User Role
export const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    const allowedRoles = ["donor", "volunteer", "admin"];

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role",
      });
    }

    const updatedUser = await updateCombinedUserField(id, { role });

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "User role updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};


// 6. Block / Unblock User
export const updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatuses = ["active", "blocked"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status",
      });
    }

    const updatedUser = await updateCombinedUserField(id, { status });

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      message: `User ${status} successfully`,
      data: updatedUser,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// 8. Admin / Volunteer Dashboard Overview Stats
export const getAdminDashboardStats = async (req, res) => {
  try {
    const [users, requests, fundings] = await Promise.all([
      fetchCombinedUsers(),
      DonationRequest.find().select("donationStatus bloodGroup createdAt").lean(),
      Funding.find().select("amount paymentStatus").lean(),
    ]);

    const totalDonors = users.filter((u) => (u.role || "donor") === "donor").length;
    const totalFunding = fundings.reduce((sum, item) => {
      if (item.paymentStatus === "failed") return sum;
      return sum + (Number(item.amount) || 0);
    }, 0);

    const statusCounts = {
      pending: 0,
      inprogress: 0,
      done: 0,
      canceled: 0,
    };

    requests.forEach((reqItem) => {
      if (statusCounts[reqItem.donationStatus] !== undefined) {
        statusCounts[reqItem.donationStatus] += 1;
      }
    });

    res.status(200).json({
      success: true,
      data: {
        totalDonors,
        totalUsers: users.length,
        totalFunding,
        totalDonationRequests: requests.length,
        statusCounts,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 7. Public Search Active Donors
export const searchDonors = async (req, res) => {
  try {
    const rawBloodGroup = typeof req.query.bloodGroup === "string" ? req.query.bloodGroup.trim() : "";
    const rawDistrict = typeof req.query.district === "string" ? req.query.district.trim() : "";
    const rawUpazila = typeof req.query.upazila === "string" ? req.query.upazila.trim() : "";

    const escapeRegex = (val) => val.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const filter = {
      status: "active",
      role: "donor",
    };

    if (rawBloodGroup) {
      filter.bloodGroup = rawBloodGroup;
    }
    if (rawDistrict) {
      filter.district = { $regex: new RegExp(`^${escapeRegex(rawDistrict)}$`, "i") };
    }
    if (rawUpazila) {
      filter.upazila = { $regex: new RegExp(`^${escapeRegex(rawUpazila)}$`, "i") };
    }

    const projection = {
      name: 1,
      email: 1,
      image: 1,
      avatar: 1,
      bloodGroup: 1,
      district: 1,
      upazila: 1,
      role: 1,
      status: 1,
      createdAt: 1,
    };

    const [betterAuthUsers, mongooseUsers] = await Promise.all([
      mongoose.connection?.db
        ? mongoose.connection.db
            .collection("user")
            .find(filter, { projection })
            .sort({ createdAt: -1 })
            .toArray()
        : Promise.resolve([]),
      User.find(filter).select("-__v").sort({ createdAt: -1 }).lean(),
    ]);

    const donorMap = new Map();

    for (const doc of [...betterAuthUsers, ...mongooseUsers]) {
      const emailKey = (doc.email || "").toLowerCase();
      if (!emailKey) continue;

      if (!donorMap.has(emailKey)) {
        donorMap.set(emailKey, {
          _id: String(doc._id || doc.id || emailKey),
          name: doc.name,
          email: doc.email,
          avatar: doc.image || doc.avatar || "",
          bloodGroup: doc.bloodGroup,
          district: doc.district,
          upazila: doc.upazila,
          role: doc.role || "donor",
          status: doc.status || "active",
        });
      }
    }

    const donors = Array.from(donorMap.values());

    res.status(200).json({
      success: true,
      totalDonors: donors.length,
      data: donors,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};