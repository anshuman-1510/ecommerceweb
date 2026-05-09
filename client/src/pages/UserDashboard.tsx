import { CalendarDays, CreditCard, PackageCheck, Truck } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { EmptyState } from "../components/ui/EmptyState";
import { Skeleton } from "../components/ui/Skeleton";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { apiFetch, formatCurrency } from "../services/api";
import type { Order, OrderStatus, PaymentStatus } from "../types";

const statusClass: Record<OrderStatus, string> = {
  Pending: "bg-amber-100 text-amber-800 dark:bg-amber-400/10 dark:text-amber-200",
  Shipped: "bg-sky-100 text-sky-800 dark:bg-sky-400/10 dark:text-sky-200",
  Delivered: "bg-emerald-100 text-emerald-800 dark:bg-emerald-400/10 dark:text-emerald-200"
};

const paymentClass: Record<PaymentStatus, string> = {
  Pending: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200",
  Paid: "bg-emerald-100 text-emerald-800 dark:bg-emerald-400/10 dark:text-emerald-200",
  Failed: "bg-rose-100 text-rose-800 dark:bg-rose-400/10 dark:text-rose-200"
};

const metricCards = [
  { icon: PackageCheck, getValue: (orders: Order[]) => orders.length, label: "Total orders" },
  { icon: Truck, getValue: (orders: Order[]) => orders.filter((order) => order.status === "Shipped").length, label: "In transit" },
  { icon: CreditCard, getValue: (orders: Order[]) => orders.filter((order) => order.paymentStatus === "Paid").length, label: "Paid orders" }
];

export const UserDashboard = () => {
  const { user } = useAuth();
  const { clearCart } = useCart();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const loadOrders = async () => {
    setLoading(true);
    try {
      const response = await apiFetch<Order[]>("/orders/my-orders");
      setOrders(response);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  useEffect(() => {
    const orderId = params.get("order");
    const payment = params.get("payment");

    const markPaid = async () => {
      if (payment === "success" && orderId) {
        try {
          await apiFetch<Order>("/payments/stripe-success", {
            method: "POST",
            body: JSON.stringify({ orderId })
          });
          clearCart();
          toast.success("Payment confirmed");
          await loadOrders();
          navigate("/dashboard", { replace: true });
        } catch (error) {
          toast.error(error instanceof Error ? error.message : "Could not confirm payment");
        }
      }
    };

    markPaid();
  }, [clearCart, navigate, params]);

  return (
    <main className="container-shell py-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h1 className="mt-2 text-4xl font-black text-slate-950 dark:text-white">Hi, {user?.name}</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Track your orders and payment status.</p>
        </div>
        <Link to="/products" className="btn-primary">Continue shopping</Link>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {metricCards.map(({ icon: Icon, getValue, label }) => (
          <div key={label} className="surface p-5">
            <Icon className="h-6 w-6 text-coral" />
            <p className="mt-4 text-3xl font-black text-slate-950 dark:text-white">{getValue(orders)}</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
          </div>
        ))}
      </div>

      <section className="mt-8">
        <h2 className="text-2xl font-black text-slate-950 dark:text-white">Order history</h2>
        {loading ? (
          <div className="mt-5 grid gap-4">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-40 w-full" />
            ))}
          </div>
        ) : orders.length ? (
          <div className="mt-5 grid gap-4">
            {orders.map((order) => (
              <article key={order._id} className="surface p-5">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div>
                    <p className="font-black text-slate-950 dark:text-white">Order #{order._id.slice(-8).toUpperCase()}</p>
                    <p className="mt-1 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                      <CalendarDays className="h-4 w-4" />
                      {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusClass[order.status]}`}>{order.status}</span>
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${paymentClass[order.paymentStatus]}`}>{order.paymentStatus}</span>
                  </div>
                </div>
                <div className="mt-5 grid gap-3">
                  {order.products.map((item) => (
                    <div key={`${order._id}-${item.product}`} className="flex items-center gap-3">
                      <img src={item.image} alt={item.title} className="h-14 w-14 rounded-lg object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-slate-950 dark:text-white">{item.title}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Qty {item.quantity}</p>
                      </div>
                      <p className="text-sm font-black text-slate-950 dark:text-white">{formatCurrency(item.price * item.quantity)}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-5 flex justify-between border-t border-slate-200 pt-4 font-black text-slate-950 dark:border-slate-800 dark:text-white">
                  <span>Total</span>
                  <span>{formatCurrency(order.totalPrice)}</span>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-5">
            <EmptyState title="No orders yet" message="Your completed orders will show up here." actionLabel="Start shopping" actionTo="/products" />
          </div>
        )}
      </section>
    </main>
  );
};
