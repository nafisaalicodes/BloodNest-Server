import Funding from "../models/Funding.js";

// 1. Create Funding
export const createFunding = async (req, res) => {
  try {
    const { userName, userEmail, amount } = req.body;

    if (!userName || !userEmail || amount === undefined) {
      return res.status(400).json({
        success: false,
        message: "Please provide user name, email and amount.",
      });
    }

    if (
      typeof amount !== "number" ||
      !Number.isFinite(amount) ||
      amount < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Amount must be a valid number greater than or equal to 1.",
      });
    }

    const funding = await Funding.create({
      userName,
      userEmail,
      amount,
    });

    res.status(201).json({
      success: true,
      message: "Funding created successfully!",
      data: funding,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 2. Get All Fundings
export const getAllFundings = async (req, res) => {
  try {
    const fundings = await Funding.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      totalFundings: fundings.length,
      data: fundings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 3. Get Single Funding
export const getSingleFunding = async (req, res) => {
  try {
    const funding = await Funding.findById(req.params.id);

    if (!funding) {
      return res.status(404).json({
        success: false,
        message: "Funding not found.",
      });
    }

    res.status(200).json({
      success: true,
      data: funding,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid Funding ID.",
    });
  }
};

// 4. Update Funding Status
export const updateFundingStatus = async (req, res) => {
  try {
    const { paymentStatus, transactionId } = req.body;

    const allowedStatuses = ["pending", "paid", "failed"];

    if (!allowedStatuses.includes(paymentStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status.",
      });
    }

    const updateData = { paymentStatus };

    if (transactionId !== undefined) {
      updateData.transactionId = transactionId;
    }

    const funding = await Funding.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!funding) {
      return res.status(404).json({
        success: false,
        message: "Funding not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Funding status updated successfully!",
      data: funding,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// 5. Delete Funding
export const deleteFunding = async (req, res) => {
  try {
    const funding = await Funding.findByIdAndDelete(req.params.id);

    if (!funding) {
      return res.status(404).json({
        success: false,
        message: "Funding not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Funding deleted successfully!",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid Funding ID.",
    });
  }
};