import express from "express";
import { createStripeSession, markStripeSuccess } from "../controllers/paymentController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/stripe-session", protect, createStripeSession);
router.post("/stripe-success", protect, markStripeSuccess);

export default router;
