import { createContext, useContext, useMemo, useState } from "react";
import toast from "react-hot-toast";
import type { CartItem, Product } from "../types";

type CartContextValue = {
  items: CartItem[];
  subtotal: number;
  totalItems: number;
  coupon: string;
  discount: number;
  total: number;
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => void;
};

const CartContext = createContext<CartContextValue | undefined>(undefined);

const loadCart = (): CartItem[] => {
  const raw = localStorage.getItem("commerce_cart");
  return raw ? (JSON.parse(raw) as CartItem[]) : [];
};

const couponRates: Record<string, number> = {
  SPRING20: 0.2,
  WELCOME10: 0.1
};

export const CartProvider = ({ children }: { children: React.ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>(loadCart);
  const [coupon, setCoupon] = useState("");

  const persist = (nextItems: CartItem[]) => {
    setItems(nextItems);
    localStorage.setItem("commerce_cart", JSON.stringify(nextItems));
  };

  const addToCart = (product: Product, quantity = 1) => {
    const existing = items.find((item) => item.product._id === product._id);
    const nextItems = existing
      ? items.map((item) =>
          item.product._id === product._id
            ? { ...item, quantity: Math.min(item.quantity + quantity, product.stock) }
            : item
        )
      : [...items, { product, quantity: Math.min(quantity, product.stock) }];

    persist(nextItems);
    toast.success("Added to cart");
  };

  const removeFromCart = (productId: string) => {
    persist(items.filter((item) => item.product._id !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    const nextItems = items
      .map((item) =>
        item.product._id === productId
          ? { ...item, quantity: Math.max(1, Math.min(quantity, item.product.stock)) }
          : item
      )
      .filter((item) => item.quantity > 0);

    persist(nextItems);
  };

  const clearCart = () => {
    persist([]);
    setCoupon("");
  };

  const applyCoupon = (code: string) => {
    const normalized = code.trim().toUpperCase();
    if (!couponRates[normalized]) {
      setCoupon("");
      toast.error("Coupon not found");
      return;
    }
    setCoupon(normalized);
    toast.success(`${normalized} applied`);
  };

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const discount = subtotal * (couponRates[coupon] || 0);
  const total = subtotal - discount;
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  const value = useMemo(
    () => ({
      items,
      subtotal,
      totalItems,
      coupon,
      discount,
      total,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      applyCoupon
    }),
    [coupon, discount, items, subtotal, total, totalItems]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return context;
};
