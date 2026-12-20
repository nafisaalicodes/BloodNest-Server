import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../config/auth.js";
import DonationRequest from "../models/DonationRequest.js";

async function getSessionUserSafe(req) {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });
    return session?.user || null;
  } catch {
    return null;
  }
}

// 1. Create Donation Request
export const createDonationRequest = async (req, res) => {
  try {
    const {
      requesterName,
      requesterEmail,
      recipientName,
      recipientDistrict,
      recipientUpazila,
      hospitalName,
      fullAddress,
      bloodGroup,
      donationDate,
      donationTime,
      requestMessage,
    } = req.body;

    if (
      !requesterName ||
      !requesterEmail ||
      !recipientName ||
      !recipientDistrict ||
      !recipientUpazila ||
      !hospitalName ||
      !fullAddress ||
      !bloodGroup ||
      !donationDate ||
      !donationTime
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required information.",
      });
    }

    const donationRequest = await DonationRequest.create({
      requesterName,
      requesterEmail,
      recipientName,
      recipientDistrict,
      recipientUpazila,
      hospitalName,
      fullAddress,
      bloodGroup,
      donationDate,
      donationTime,
      requestMessage,
    });

    res.status(201).json({
      success: true,
      message: "Donation request created successfully!",
      data: donationRequest,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 2. Get All Donation Requests
export const getAllDonationRequests = async (req, res) => {
  try {
    const requests = await DonationRequest.find().sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      totalRequests: requests.length,
      data: requests,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 3. Get Single Donation Request
export const getSingleDonationRequest = async (req, res) => {
  try {
    const request = await DonationRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Donation request not found.",
      });
    }

    res.status(200).json({
      success: true,
      data: request,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid Donation Request ID.",
    });
  }
};

// 4. Update Donation Request
export const updateDonationRequest = async (req, res) => {
  try {
    const existing = await DonationRequest.findById(req.params.id);

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Donation request not found.",
      });
    }

    const sessionUser = await getSessionUserSafe(req);
    if (
      sessionUser?.role === "volunteer" &&
      existing.requesterEmail?.toLowerCase() !== sessionUser.email?.toLowerCase()
    ) {
      return res.status(403).json({
        success: false,
        message: "Access denied! Volunteers can only update donation status.",
      });
    }

    const allowedFields = [
      "recipientName",
      "recipientDistrict",
      "recipientUpazila",
      "hospitalName",
      "fullAddress",
      "bloodGroup",
      "donationDate",
      "donationTime",
      "requestMessage",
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
        message: "No valid fields provided for update.",
      });
    }

    const request = await DonationRequest.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Donation request not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Donation request updated successfully!",
      data: request,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// 5. Update Donation Request Status
export const updateDonationRequestStatus = async (req, res) => {
  try {
    const { donationStatus } = req.body;

    const allowedStatuses = [
      "pending",
      "inprogress",
      "done",
      "canceled",
    ];

    if (!allowedStatuses.includes(donationStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid donation status.",
      });
    }

    const request = await DonationRequest.findByIdAndUpdate(
      req.params.id,
      { donationStatus },
      { new: true, runValidators: true }
    );

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Donation request not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Donation status updated successfully!",
      data: request,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// 6. Delete Donation Request
export const deleteDonationRequest = async (req, res) => {
  try {
    const existing = await DonationRequest.findById(req.params.id);

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Donation request not found.",
      });
    }

    const sessionUser = await getSessionUserSafe(req);
    if (
      sessionUser?.role === "volunteer" &&
      existing.requesterEmail?.toLowerCase() !== sessionUser.email?.toLowerCase()
    ) {
      return res.status(403).json({
        success: false,
        message: "Access denied! Volunteers can only update donation status.",
      });
    }

    await DonationRequest.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Donation request deleted successfully!",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid Donation Request ID.",
    });
  }
};