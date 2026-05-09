import { ArrowRight, BadgeCheck, Mail, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ProductCard } from "../components/product/ProductCard";
import { ProductCardSkeleton } from "../components/ui/Skeleton";
import { apiFetch } from "../services/api";
import type { Product, ProductsResponse } from "../types";

const categories = [
  {
    name: "Tech",
    image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80"
  },
  {
    name: "Fashion",
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=80"
  },
  {
    name: "Home",
    image: "https://images.unsplash.com/photo-1484101403633-562f891dc89a?auto=format&fit=crop&w=900&q=80"
  },
  {
    name: "Fitness",
    image: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=80"
  }
];

const testimonials = [
  {
    quote: "The checkout flow is fast, the recommendations feel curated, and the order updates are clear.",
    name: "Meera S.",
    role: "Design lead"
  },
  {
    quote: "I used the admin dashboard to update inventory during a sale without touching a spreadsheet.",
    name: "Arjun K.",
    role: "Store operator"
  },
  {
    quote: "Product pages have the right amount of detail. It feels premium without becoming noisy.",
    name: "Nina P.",
    role: "Repeat customer"
  }
];

const assuranceItems = [
  { icon: ShieldCheck, text: "JWT-protected customer and admin routes" },
  { icon: Truck, text: "Order status tracking from pending to delivered" },
  { icon: BadgeCheck, text: "Stripe test checkout and server-side totals" }
];

export const Home = () => {
  const [featured, setFeatured] = useState<Product[]>([]);
  const [bestSellers, setBestSellers] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHome = async () => {
      try {
        const [featuredResponse, bestSellerResponse] = await Promise.all([
          apiFetch<ProductsResponse>("/products?featured=true&limit=4"),
          apiFetch<ProductsResponse>("/products?bestSeller=true&limit=4")
        ]);
        setFeatured(featuredResponse.products);
        setBestSellers(bestSellerResponse.products);
      } finally {
        setLoading(false);
      }
    };

    loadHome();
  }, []);

  return (
    <main>
      <section className="relative isolate overflow-hidden bg-slate-950">
        <img
          src="https://images.unsplash.com/photo-1607083206968-13611e3d76db?auto=format&fit=crop&w=1800&q=80"
          alt="Curated ecommerce products"
          className="absolute inset-0 h-full w-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-slate-950/45" />
        <div className="container-shell relative grid min-h-[560px] items-center py-20">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl text-white"
          >
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-xs font-bold uppercase tracking-normal backdrop-blur">
              <Sparkles className="h-4 w-4 text-coral" />
              New season edit
            </span>
            <h1 className="mt-6 max-w-2xl text-4xl font-black leading-tight sm:text-5xl lg:text-6xl">
              Commerce Studio
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-100 sm:text-lg">
              Shop refined everyday essentials with fast checkout, secure payments, and order tracking from a polished full-stack storefront.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/products" className="btn-primary bg-white text-slate-950 hover:bg-slate-100">
                Shop collection
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/products?bestSeller=true" className="btn-secondary border-white/30 bg-white/10 text-white hover:bg-white/15">
                View best sellers
              </Link>
            </div>
            <div className="mt-10 grid max-w-2xl gap-3 sm:grid-cols-3">
              {[
                ["12K+", "orders fulfilled"],
                ["4.8/5", "average rating"],
                ["48 hr", "dispatch window"]
              ].map(([value, label]) => (
                <div key={value} className="rounded-lg border border-white/15 bg-white/10 p-4 backdrop-blur">
                  <p className="text-2xl font-black">{value}</p>
                  <p className="text-xs text-slate-200">{label}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      <section className="container-shell py-14">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">Featured products</p>
            <h2 className="mt-2 text-3xl font-black text-slate-950 dark:text-white">Fresh picks for this week</h2>
          </div>
          <Link to="/products?featured=true" className="btn-secondary">
            Browse all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {loading
            ? Array.from({ length: 4 }).map((_, index) => <ProductCardSkeleton key={index} />)
            : featured.map((product) => <ProductCard key={product._id} product={product} />)}
        </div>
      </section>

      <section className="bg-white py-14 dark:bg-slate-950">
        <div className="container-shell">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Categories</p>
              <h2 className="mt-2 text-3xl font-black text-slate-950 dark:text-white">Shop by lifestyle</h2>
            </div>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-4">
            {categories.map((category) => (
              <Link
                key={category.name}
                to={`/products?category=${category.name}`}
                className="group relative min-h-52 overflow-hidden rounded-lg bg-slate-900"
              >
                <img
                  src={category.image}
                  alt={category.name}
                  className="absolute inset-0 h-full w-full object-cover opacity-80 transition duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-slate-950/35" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <h3 className="text-xl font-black">{category.name}</h3>
                  <span className="mt-2 inline-flex items-center gap-2 text-sm font-bold">
                    Explore
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container-shell py-14">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">Best sellers</p>
            <h2 className="mt-2 text-3xl font-black text-slate-950 dark:text-white">Customer favorites</h2>
          </div>
          <Link to="/products?sort=-rating" className="btn-secondary">
            Top rated
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {loading
            ? Array.from({ length: 4 }).map((_, index) => <ProductCardSkeleton key={index} />)
            : bestSellers.map((product) => <ProductCard key={product._id} product={product} />)}
        </div>
      </section>

      <section className="bg-slate-950 py-14 text-white">
        <div className="container-shell grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <div>
            <p className="eyebrow">Proof</p>
            <h2 className="mt-2 text-3xl font-black">Built for shoppers and operators</h2>
            <div className="mt-6 grid gap-3">
              {assuranceItems.map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/5 p-4">
                  <Icon className="h-5 w-5 text-mint" />
                  <span className="text-sm text-slate-200">{text}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {testimonials.map((testimonial) => (
              <article key={testimonial.name} className="rounded-lg border border-white/10 bg-white/5 p-5">
                <p className="text-sm leading-6 text-slate-200">"{testimonial.quote}"</p>
                <div className="mt-5">
                  <p className="font-bold">{testimonial.name}</p>
                  <p className="text-xs text-slate-400">{testimonial.role}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="container-shell py-14">
        <div className="surface grid gap-6 p-6 md:grid-cols-[1fr_auto] md:items-center md:p-8">
          <div>
            <p className="eyebrow">Newsletter</p>
            <h2 className="mt-2 text-2xl font-black text-slate-950 dark:text-white">Get product drops and private offers</h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Join the list for weekly edits and launch discounts.</p>
          </div>
          <form className="flex flex-col gap-3 sm:flex-row">
            <label className="relative min-w-72">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input className="input pl-11" type="email" placeholder="you@example.com" />
            </label>
            <button className="btn-primary" type="submit">Subscribe</button>
          </form>
        </div>
      </section>
    </main>
  );
};
