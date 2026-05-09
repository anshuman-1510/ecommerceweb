import { CreditCard, MapPin, Phone, ShieldCheck } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { EmptyState } from "../components/ui/EmptyState";
import { useCart } from "../context/CartContext";
import { apiFetch, formatCurrency } from "../services/api";
import type { Order, ShippingAddress } from "../types";

const initialAddress: ShippingAddress = {
  fullName: "",
  street: "",
  city: "",
  state: "",
  postalCode: "",
  country: "India"
};

export const Checkout = () => {
  const navigate = useNavigate();
  const { items, subtotal, discount, total, coupon, clearCart } = useCart();
  const [address, setAddress] = useState(initialAddress);
  const [phone, setPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"Stripe" | "Cash on Delivery">("Stripe");
  const [submitting, setSubmitting] = useState(false);

  const updateAddress = (field: keyof ShippingAddress, value: string) => {
    setAddress((current) => ({ ...current, [field]: value }));
  };

  const placeOrder = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);

    try {
      const order = await apiFetch<Order>("/orders", {
        method: "POST",
        body: JSON.stringify({
          products: items.map((item) => ({ product: item.product._id, quantity: item.quantity })),
          shippingAddress: address,
          phone,
          paymentMethod,
          couponCode: coupon
        })
      });

      if (paymentMethod === "Stripe") {
        const session = await apiFetch<{ url: string }>("/payments/stripe-session", {
          method: "POST",
          body: JSON.stringify({ orderId: order._id })
        });
        clearCart();
        window.location.href = session.url;
        return;
      }

      clearCart();
      toast.success("Order placed");
      navigate("/dashboard");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not place order");
    } finally {
      setSubmitting(false);
    }
  };

  if (!items.length) {
    return (
      <main className="container-shell py-10">
        <EmptyState title="Nothing to checkout" message="Your cart is empty." actionLabel="Shop products" actionTo="/products" />
      </main>
    );
  }

  return (
    <main className="container-shell py-10">
      <div>
        <p className="eyebrow">Checkout</p>
        <h1 className="mt-2 text-4xl font-black text-slate-950 dark:text-white">Shipping and payment</h1>
      </div>

      <form onSubmit={placeOrder} className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
        <section className="grid gap-6">
          <div className="surface p-6">
            <h2 className="flex items-center gap-2 text-xl font-black text-slate-950 dark:text-white">
              <MapPin className="h-5 w-5 text-coral" />
              Shipping address
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {[
                ["fullName", "Full name"],
                ["street", "Street address"],
                ["city", "City"],
                ["state", "State"],
                ["postalCode", "Postal code"],
                ["country", "Country"]
              ].map(([field, label]) => (
                <label key={field} className={field === "street" ? "grid gap-2 sm:col-span-2" : "grid gap-2"}>
                  <span className="label">{label}</span>
                  <input
                    className="input"
                    value={address[field as keyof ShippingAddress]}
                    onChange={(event) => updateAddress(field as keyof ShippingAddress, event.target.value)}
                    required
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="surface p-6">
            <h2 className="flex items-center gap-2 text-xl font-black text-slate-950 dark:text-white">
              <Phone className="h-5 w-5 text-mint" />
              Contact and payment
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="grid gap-2">
                <span className="label">Phone number</span>
                <input className="input" value={phone} onChange={(event) => setPhone(event.target.value)} required />
              </label>
              <label className="grid gap-2">
                <span className="label">Payment method</span>
                <select className="input" value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value as "Stripe" | "Cash on Delivery")}>
                  <option>Stripe</option>
                  <option>Cash on Delivery</option>
                </select>
              </label>
            </div>
            <div className="mt-5 flex items-center gap-3 rounded-lg border border-slate-200 p-4 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-300">
              <ShieldCheck className="h-5 w-5 text-coral" />
              Stripe runs in test mode when STRIPE_SECRET_KEY uses a test key.
            </div>
          </div>
        </section>

        <aside className="surface h-max p-5">
          <h2 className="text-xl font-black text-slate-950 dark:text-white">Order summary</h2>
          <div className="mt-5 grid gap-3">
            {items.map((item) => (
              <div key={item.product._id} className="flex gap-3">
                <img src={item.product.images[0]} alt={item.product.title} className="h-14 w-14 rounded-lg object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-slate-950 dark:text-white">{item.product.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Qty {item.quantity}</p>
                </div>
                <span className="text-sm font-bold">{formatCurrency(item.product.price * item.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="mt-5 space-y-3 border-t border-slate-200 pt-5 text-sm dark:border-slate-800">
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>Discount</span>
              <span>-{formatCurrency(discount)}</span>
            </div>
            <div className="flex justify-between text-lg font-black text-slate-950 dark:text-white">
              <span>Total</span>
              <span>{formatCurrency(total)}</span>
            </div>
          </div>
          <button className="btn-primary mt-5 w-full" type="submit" disabled={submitting}>
            <CreditCard className="h-4 w-4" />
            {submitting ? "Placing order..." : "Place order"}
          </button>
        </aside>
      </form>
    </main>
  );
};
