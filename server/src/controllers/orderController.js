import { Order } from "../models/Order.js";
import { Product } from "../models/Product.js";
import { User } from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const couponDiscounts = {
  SPRING20: 0.2,
  WELCOME10: 0.1
};

export const createOrder = asyncHandler(async (req, res) => {
  const { products = [], shippingAddress, phone, paymentMethod = "Stripe", couponCode } = req.body;

  if (!products.length) {
    res.status(400);
    throw new Error("Your cart is empty");
  }

  if (!shippingAddress || !phone) {
    res.status(400);
    throw new Error("Shipping address and phone are required");
  }

  const productIds = products.map((item) => item.product);
  const dbProducts = await Product.find({ _id: { $in: productIds } });
  const productMap = new Map(dbProducts.map((product) => [product._id.toString(), product]));

  const orderProducts = products.map((item) => {
    const product = productMap.get(item.product);
    const quantity = Number(item.quantity);

    if (!product) {
      res.status(404);
      throw new Error("One or more products no longer exist");
    }

    if (product.stock < quantity) {
      res.status(400);
      throw new Error(`${product.title} has only ${product.stock} in stock`);
    }

    return {
      product: product._id,
      title: product.title,
      image: product.images[0],
      price: product.price,
      quantity
    };
  });

  const subtotal = orderProducts.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountRate = couponDiscounts[couponCode?.toUpperCase()] || 0;
  const totalPrice = Math.max(0, Number((subtotal * (1 - discountRate)).toFixed(2)));

  const order = await Order.create({
    user: req.user._id,
    products: orderProducts,
    totalPrice,
    shippingAddress,
    phone,
    paymentMethod,
    paymentStatus: paymentMethod === "Cash on Delivery" ? "Pending" : "Pending"
  });

  await Promise.all(
    orderProducts.map((item) =>
      Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } })
    )
  );

  res.status(201).json(order);
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort("-createdAt");
  res.json(orders);
});

export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate("user", "name email");

  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }

  const isOwner = order.user._id.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== "admin") {
    res.status(403);
    throw new Error("Not authorized to view this order");
  }

  res.json(order);
});

export const getOrders = asyncHandler(async (_req, res) => {
  const orders = await Order.find({}).populate("user", "name email").sort("-createdAt");
  res.json(orders);
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, paymentStatus } = req.body;
  const order = await Order.findById(req.params.id);

  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }

  if (status) order.status = status;
  if (paymentStatus) {
    order.paymentStatus = paymentStatus;
    if (paymentStatus === "Paid") order.paidAt = new Date();
  }

  await order.save();
  res.json(order);
});

export const getAnalytics = asyncHandler(async (_req, res) => {
  const [totalUsers, totalProducts, totalOrders, paidRevenue, ordersByStatus, lowStockProducts] =
    await Promise.all([
      User.countDocuments({ role: "user" }),
      Product.countDocuments({}),
      Order.countDocuments({}),
      Order.aggregate([
        { $match: { paymentStatus: { $in: ["Paid", "Pending"] } } },
        { $group: { _id: null, total: { $sum: "$totalPrice" } } }
      ]),
      Order.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      Product.find({ stock: { $lte: 8 } }).sort("stock").limit(5)
    ]);

  res.json({
    totalUsers,
    totalProducts,
    totalOrders,
    totalSales: paidRevenue[0]?.total || 0,
    ordersByStatus,
    lowStockProducts
  });
});
