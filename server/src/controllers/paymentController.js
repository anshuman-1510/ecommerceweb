import Stripe from "stripe";
import { Order } from "../models/Order.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const createStripeSession = asyncHandler(async (req, res) => {
  const { orderId } = req.body;
  const secretKey = process.env.STRIPE_SECRET_KEY;
  const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";

  if (!secretKey || secretKey === "sk_test_replace_me") {
    if (process.env.NODE_ENV !== "production") {
      const order = await Order.findById(orderId);
      if (!order) {
        res.status(404);
        throw new Error("Order not found");
      }

      order.stripeSessionId = `mock_${Date.now()}`;
      await order.save();

      res.json({ url: `${clientUrl}/dashboard?payment=success&order=${order._id}&mock=true` });
      return;
    }

    res.status(503);
    throw new Error("Stripe is not configured. Add STRIPE_SECRET_KEY to server/.env.");
  }

  const order = await Order.findById(orderId);
  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }

  if (order.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Not authorized to pay for this order");
  }

  const stripe = new Stripe(secretKey);

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    line_items: order.products.map((item) => ({
      quantity: item.quantity,
      price_data: {
        currency: "inr",
        unit_amount: Math.round(item.price * 100),
        product_data: {
          name: item.title,
          images: [item.image]
        }
      }
    })),
    metadata: {
      orderId: order._id.toString(),
      userId: req.user._id.toString()
    },
    success_url: `${clientUrl}/dashboard?payment=success&order=${order._id}`,
    cancel_url: `${clientUrl}/checkout?payment=cancelled&order=${order._id}`
  });

  order.stripeSessionId = session.id;
  await order.save();

  res.json({ url: session.url });
});

export const handleStripeWebhook = asyncHandler(async (req, res) => {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = req.headers["stripe-signature"];

  if (!secretKey || !webhookSecret) {
    res.status(503);
    throw new Error("Stripe webhook is not configured");
  }

  const stripe = new Stripe(secretKey);
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, signature, webhookSecret);
  } catch (error) {
    res.status(400);
    throw new Error(`Webhook signature verification failed: ${error.message}`);
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const orderId = session.metadata?.orderId;

    if (orderId) {
      const order = await Order.findById(orderId);
      if (order) {
        order.paymentStatus = "Paid";
        order.paidAt = new Date();
        order.stripeSessionId = session.id;
        await order.save();
      }
    }
  }

  res.json({ received: true });
});

export const markStripeSuccess = asyncHandler(async (req, res) => {
  const { orderId } = req.body;
  const order = await Order.findById(orderId);

  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }

  if (order.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Not authorized to update this order");
  }

  order.paymentStatus = "Paid";
  order.paidAt = new Date();
  await order.save();

  res.json(order);
});
