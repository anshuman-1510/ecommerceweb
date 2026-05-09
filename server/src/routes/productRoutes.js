import express from "express";
import {
  createProduct,
  createProductReview,
  deleteProduct,
  getFilterOptions,
  getProductById,
  getProducts,
  getRelatedProducts,
  updateProduct
} from "../controllers/productController.js";
import { admin, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.route("/").get(getProducts).post(protect, admin, createProduct);
router.get("/meta/filters", getFilterOptions);
router.get("/:id/related", getRelatedProducts);
router.post("/:id/reviews", protect, createProductReview);
router.route("/:id").get(getProductById).put(protect, admin, updateProduct).delete(protect, admin, deleteProduct);

export default router;
