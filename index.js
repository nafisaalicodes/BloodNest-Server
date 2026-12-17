import express from "express";
import cors from "cors"
import dotenv from "dotenv"
import mongoose from "mongoose"
import jwt from "jsonwebtoken";
dotenv.config();

const app = express();

const token = jwt.sign(
  { email: "user@gmail.com" },
  process.env.JWT_SECRET,
  { expiresIn: "21d" }
);

app.use(cors({
  origin: "http://localhost:3000",
}));

app.use(express.json());

app.get("/", (req, res) => {
  res.send("BloodNest Server is Running!");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`BloodNest server running on port ${PORT}`);
});