import { ArrowRight, CreditCard, Instagram, ShieldCheck, Truck } from "lucide-react";
import { Link } from "react-router-dom";

export const Footer = () => (
  <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
    <div className="container-shell py-12">
      <div className="grid gap-8 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <h2 className="text-xl font-black text-slate-950 dark:text-white">Commerce Studio</h2>
          <p className="mt-3 max-w-sm text-sm leading-6 text-slate-500 dark:text-slate-400">
            Curated essentials across tech, home, fitness, beauty, and everyday style.
          </p>
          <div className="mt-5 flex gap-3">
            <span className="icon-button" title="Secure checkout" aria-label="Secure checkout">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <span className="icon-button" title="Fast shipping" aria-label="Fast shipping">
              <Truck className="h-5 w-5" />
            </span>
            <span className="icon-button" title="Stripe payments" aria-label="Stripe payments">
              <CreditCard className="h-5 w-5" />
            </span>
          </div>
        </div>
        <div>
          <h3 className="text-sm font-bold text-slate-950 dark:text-white">Shop</h3>
          <div className="mt-4 grid gap-3 text-sm text-slate-500 dark:text-slate-400">
            <Link to="/products" className="hover:text-coral">All products</Link>
            <Link to="/products?category=Tech" className="hover:text-coral">Tech</Link>
            <Link to="/products?category=Fashion" className="hover:text-coral">Fashion</Link>
          </div>
        </div>
        <div>
          <h3 className="text-sm font-bold text-slate-950 dark:text-white">Account</h3>
          <div className="mt-4 grid gap-3 text-sm text-slate-500 dark:text-slate-400">
            <Link to="/dashboard" className="hover:text-coral">Orders</Link>
            <Link to="/cart" className="hover:text-coral">Cart</Link>
            <Link to="/checkout" className="hover:text-coral">Checkout</Link>
          </div>
        </div>
        <div>
          <h3 className="text-sm font-bold text-slate-950 dark:text-white">Follow</h3>
          <p className="mt-4 text-sm leading-6 text-slate-500 dark:text-slate-400">Weekly drops and limited offers.</p>
          <a href="https://instagram.com" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-slate-950 hover:text-coral dark:text-white">
            <Instagram className="h-4 w-4" />
            Instagram
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </div>
      <div className="mt-10 flex flex-col gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
        <span>(c) 2026 Commerce Studio. All rights reserved.</span>
        <span>Built with React, Express, MongoDB, JWT, and Stripe.</span>
      </div>
    </div>
  </footer>
);
