import express from "express";
import {
  createOrder,
  getAnalytics,
  getMyOrders,
  getOrderById,
  getOrders,
  updateOrderStatus
} from "../controllers/orderController.js";
import { admin, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.route("/").post(protect, createOrder).get(protect, admin, getOrders);
router.get("/my-orders", protect, getMyOrders);
router.get("/analytics", protect, admin, getAnalytics);
router.get("/:id", protect, getOrderById);
router.patch("/:id/status", protect, admin, updateOrderStatus);

export default router;
