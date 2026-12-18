import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import User from "./models/User.js";
import DonationRequest from "./models/DonationRequest.js";
import Funding from "./models/Funding.js";
import userRoutes from "./routes/userRoutes.js";
import donationRequestRoutes from "./routes/donationRequestRoutes.js";

dotenv.config();

const app = express();

app.use(cors({
  origin: "http://localhost:3000",
}));

app.use(express.json());

connectDB();
// User Routes
app.use("/api/users", userRoutes);
app.use("/api/donation-requests", donationRequestRoutes);

app.get("/", (req, res) => {
  res.send("BloodNest Server is Running!");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`BloodNest Server running on port ${PORT}`);
});