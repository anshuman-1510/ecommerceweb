export type Role = "user" | "admin";

export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
};

export type Review = {
  _id?: string;
  user: string;
  name: string;
  rating: number;
  comment: string;
  createdAt?: string;
};

export type Product = {
  _id: string;
  title: string;
  description: string;
  price: number;
  images: string[];
  category: string;
  brand: string;
  rating: number;
  numReviews: number;
  stock: number;
  featured: boolean;
  bestSeller: boolean;
  tags: string[];
  reviews: Review[];
  createdAt?: string;
};

export type ProductsResponse = {
  products: Product[];
  page: number;
  pages: number;
  total: number;
};

export type CartItem = {
  product: Product;
  quantity: number;
};

export type ShippingAddress = {
  fullName: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
};

export type OrderProduct = {
  product: string;
  title: string;
  image: string;
  price: number;
  quantity: number;
};

export type OrderStatus = "Pending" | "Shipped" | "Delivered";
export type PaymentStatus = "Pending" | "Paid" | "Failed";

export type Order = {
  _id: string;
  user: string | { _id: string; name: string; email: string };
  products: OrderProduct[];
  totalPrice: number;
  shippingAddress: ShippingAddress;
  phone: string;
  paymentMethod: "Stripe" | "Cash on Delivery";
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  createdAt: string;
  paidAt?: string;
};

export type Analytics = {
  totalUsers: number;
  totalProducts: number;
  totalOrders: number;
  totalSales: number;
  ordersByStatus: Array<{ _id: OrderStatus; count: number }>;
  lowStockProducts: Product[];
};
