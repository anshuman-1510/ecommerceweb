import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import { products } from "./data/products.js";
import { Order } from "./models/Order.js";
import { Product } from "./models/Product.js";
import { User } from "./models/User.js";

dotenv.config();

const seed = async () => {
  await connectDB();

  await Promise.all([Order.deleteMany({}), Product.deleteMany({}), User.deleteMany({})]);

  const admin = await User.create({
    name: "Commerce Admin",
    email: process.env.SEED_ADMIN_EMAIL || "admin@commerce.test",
    password: process.env.SEED_ADMIN_PASSWORD || "Admin123!",
    role: "admin"
  });

  const user = await User.create({
    name: "Demo Customer",
    email: "customer@commerce.test",
    password: "Customer123!",
    role: "user"
  });

  await Product.insertMany(products);

  console.log("Database seeded successfully");
  console.log(`Admin: ${admin.email} / ${process.env.SEED_ADMIN_PASSWORD || "Admin123!"}`);
  console.log(`Customer: ${user.email} / Customer123!`);
  process.exit(0);
};

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
