import mongoose from "mongoose";

const donationRequestSchema = new mongoose.Schema(
  {
    requesterName: {
      type: String,
      required: true,
    },

    requesterEmail: {
      type: String,
      required: true,
      lowercase: true,
    },

    recipientName: {
      type: String,
      required: true,
    },

    recipientDistrict: {
      type: String,
      required: true,
    },

    recipientUpazila: {
      type: String,
      required: true,
    },

    hospitalName: {
      type: String,
      required: true,
    },

    fullAddress: {
      type: String,
      required: true,
    },

    bloodGroup: {
      type: String,
      required: true,
      enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
    },

    donationDate: {
      type: Date,
      required: true,
    },

    donationTime: {
      type: String,
      required: true,
    },

    requestMessage: {
      type: String,
      required: true,
    },

    donationStatus: {
      type: String,
      enum: ["pending", "inprogress", "done", "canceled"],
      default: "pending",
    },

    donorInformation: {
      donorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null,
      },

      donorName: {
        type: String,
        default: "",
      },

      donorEmail: {
        type: String,
        default: "",
      },
    },
  },
  {
    timestamps: true,
  }
);

const DonationRequest = mongoose.model(
  "DonationRequest",
  donationRequestSchema
);

export default DonationRequest;