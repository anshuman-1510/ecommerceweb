import mongoose from "mongoose";
import { Product } from "../models/Product.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const buildProductQuery = (query) => {
  const filters = {};

  if (query.search) {
    filters.$text = { $search: query.search };
  }

  if (query.category && query.category !== "All") {
    filters.category = query.category;
  }

  if (query.brand && query.brand !== "All") {
    filters.brand = query.brand;
  }

  if (query.minPrice || query.maxPrice) {
    filters.price = {};
    if (query.minPrice) filters.price.$gte = Number(query.minPrice);
    if (query.maxPrice) filters.price.$lte = Number(query.maxPrice);
  }

  if (query.rating) {
    filters.rating = { $gte: Number(query.rating) };
  }

  if (query.featured === "true") {
    filters.featured = true;
  }

  if (query.bestSeller === "true") {
    filters.bestSeller = true;
  }

  return filters;
};

export const getProducts = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 12;
  const skip = (page - 1) * limit;
  const filters = buildProductQuery(req.query);
  const sort = req.query.sort || "-createdAt";

  const [products, total] = await Promise.all([
    Product.find(filters).sort(sort).skip(skip).limit(limit),
    Product.countDocuments(filters)
  ]);

  res.json({
    products,
    page,
    pages: Math.ceil(total / limit),
    total
  });
});

export const getFilterOptions = asyncHandler(async (_req, res) => {
  const [categories, brands] = await Promise.all([
    Product.distinct("category"),
    Product.distinct("brand")
  ]);

  res.json({
    categories: categories.sort(),
    brands: brands.sort()
  });
});

export const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  res.json(product);
});

export const getRelatedProducts = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  const related = await Product.find({
    _id: { $ne: product._id },
    category: product.category
  })
    .sort("-rating")
    .limit(4);

  res.json(related);
});

export const createProduct = asyncHandler(async (req, res) => {
  const product = await Product.create(req.body);
  res.status(201).json(product);
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  res.json(product);
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  res.json({ message: "Product deleted" });
});

export const createProductReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }

  const alreadyReviewed = product.reviews.some(
    (review) => review.user.toString() === req.user._id.toString()
  );

  if (alreadyReviewed) {
    res.status(409);
    throw new Error("You already reviewed this product");
  }

  product.reviews.push({
    user: new mongoose.Types.ObjectId(req.user._id),
    name: req.user.name,
    rating: Number(rating),
    comment
  });

  product.numReviews = product.reviews.length;
  product.rating =
    product.reviews.reduce((sum, review) => sum + review.rating, 0) / product.reviews.length;

  await product.save();
  res.status(201).json(product);
});
