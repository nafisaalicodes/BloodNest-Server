import express from "express";
import { askBloodDonationChatbot } from "../controllers/chatbotController.js";

const router = express.Router();

router.post("/ask", askBloodDonationChatbot);

export default router;
