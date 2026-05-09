import { Minus, Plus, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { EmptyState } from "../components/ui/EmptyState";
import { useCart } from "../context/CartContext";
import { formatCurrency } from "../services/api";

export const Cart = () => {
  const { items, subtotal, discount, total, coupon, applyCoupon, removeFromCart, updateQuantity } = useCart();

  if (!items.length) {
    return (
      <main className="container-shell py-10">
        <EmptyState title="Your cart is empty" message="Add a few products and they will appear here." actionLabel="Shop products" actionTo="/products" />
      </main>
    );
  }

  return (
    <main className="container-shell py-10">
      <div>
        <p className="eyebrow">Cart</p>
        <h1 className="mt-2 text-4xl font-black text-slate-950 dark:text-white">Review your bag</h1>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
        <section className="grid gap-4">
          {items.map((item) => (
            <article key={item.product._id} className="surface grid gap-4 p-4 sm:grid-cols-[140px_1fr_auto]">
              <Link to={`/products/${item.product._id}`} className="overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">
                <img src={item.product.images[0]} alt={item.product.title} className="aspect-square h-full w-full object-cover" />
              </Link>
              <div>
                <p className="text-xs font-bold uppercase tracking-normal text-coral">{item.product.category}</p>
                <Link to={`/products/${item.product._id}`} className="mt-1 block text-xl font-black text-slate-950 hover:text-coral dark:text-white">
                  {item.product.title}
                </Link>
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{item.product.brand}</p>
                <p className="mt-3 font-black text-slate-950 dark:text-white">{formatCurrency(item.product.price)}</p>
              </div>
              <div className="flex items-center gap-3 sm:flex-col sm:items-end sm:justify-between">
                <button type="button" className="icon-button" aria-label="Remove item" title="Remove item" onClick={() => removeFromCart(item.product._id)}>
                  <Trash2 className="h-4 w-4" />
                </button>
                <div className="inline-flex h-11 items-center rounded-lg border border-slate-300 bg-white px-2 dark:border-slate-700 dark:bg-slate-950">
                  <button type="button" className="icon-button h-8 w-8 border-0" aria-label="Decrease quantity" onClick={() => updateQuantity(item.product._id, item.quantity - 1)}>
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-10 text-center font-black">{item.quantity}</span>
                  <button type="button" className="icon-button h-8 w-8 border-0" aria-label="Increase quantity" onClick={() => updateQuantity(item.product._id, item.quantity + 1)}>
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>

        <aside className="surface h-max p-5">
          <h2 className="text-xl font-black text-slate-950 dark:text-white">Order summary</h2>
          <div className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>Discount {coupon && `(${coupon})`}</span>
              <span>-{formatCurrency(discount)}</span>
            </div>
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>Shipping</span>
              <span>Free</span>
            </div>
            <div className="border-t border-slate-200 pt-3 text-lg font-black text-slate-950 dark:border-slate-800 dark:text-white">
              <div className="flex justify-between">
                <span>Total</span>
                <span>{formatCurrency(total)}</span>
              </div>
            </div>
          </div>
          <form
            className="mt-5 flex gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              const formData = new FormData(event.currentTarget);
              applyCoupon(String(formData.get("coupon") || ""));
            }}
          >
            <input className="input" name="coupon" placeholder="SPRING20" />
            <button className="btn-secondary px-4" type="submit">Apply</button>
          </form>
          <Link to="/checkout" className="btn-primary mt-5 w-full">
            Checkout
          </Link>
          <Link to="/products" className="btn-secondary mt-3 w-full">
            Continue shopping
          </Link>
        </aside>
      </div>
    </main>
  );
};
