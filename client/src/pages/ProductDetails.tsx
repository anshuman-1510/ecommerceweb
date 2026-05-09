import { ArrowLeft, BadgeCheck, Minus, Plus, Send, ShoppingCart, Truck } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Link, useParams } from "react-router-dom";
import { ProductCard } from "../components/product/ProductCard";
import { Rating } from "../components/ui/Rating";
import { Skeleton } from "../components/ui/Skeleton";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { apiFetch, formatCurrency } from "../services/api";
import type { Product } from "../types";

export const ProductDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [selectedImage, setSelectedImage] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState("5");
  const [comment, setComment] = useState("");

  useEffect(() => {
    const loadProduct = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const [productResponse, relatedResponse] = await Promise.all([
          apiFetch<Product>(`/products/${id}`),
          apiFetch<Product[]>(`/products/${id}/related`)
        ]);
        setProduct(productResponse);
        setSelectedImage(productResponse.images[0]);
        setRelated(relatedResponse);
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [id]);

  const submitReview = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!id || !comment.trim()) return;

    try {
      const updated = await apiFetch<Product>(`/products/${id}/reviews`, {
        method: "POST",
        body: JSON.stringify({ rating: Number(rating), comment })
      });
      setProduct(updated);
      setComment("");
      toast.success("Review added");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not add review");
    }
  };

  if (loading) {
    return (
      <main className="container-shell py-10">
        <Skeleton className="h-6 w-36" />
        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <Skeleton className="aspect-square" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-12 w-48" />
          </div>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="container-shell py-10">
        <Link to="/products" className="btn-secondary">
          <ArrowLeft className="h-4 w-4" />
          Back to products
        </Link>
      </main>
    );
  }

  return (
    <main className="container-shell py-10">
      <Link to="/products" className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-coral dark:text-slate-400">
        <ArrowLeft className="h-4 w-4" />
        Back to products
      </Link>

      <section className="mt-8 grid gap-8 lg:grid-cols-[1fr_0.95fr]">
        <div className="grid gap-4">
          <div className="surface overflow-hidden">
            <img src={selectedImage} alt={product.title} className="aspect-square w-full object-cover" />
          </div>
          <div className="grid grid-cols-4 gap-3">
            {product.images.map((image) => (
              <button
                key={image}
                type="button"
                className={`overflow-hidden rounded-lg border ${selectedImage === image ? "border-coral" : "border-slate-200 dark:border-slate-800"}`}
                onClick={() => setSelectedImage(image)}
              >
                <img src={image} alt={product.title} className="aspect-square w-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="eyebrow">{product.category}</span>
          <h1 className="mt-2 text-4xl font-black leading-tight text-slate-950 dark:text-white">{product.title}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <Rating value={product.rating} count={product.numReviews} />
            <span className="rounded-full bg-mint/10 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
              {product.stock > 0 ? "In stock" : "Out of stock"}
            </span>
          </div>
          <p className="mt-6 text-3xl font-black text-slate-950 dark:text-white">{formatCurrency(product.price)}</p>
          <p className="mt-4 text-base leading-7 text-slate-600 dark:text-slate-300">{product.description}</p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="surface-muted p-4">
              <p className="text-xs font-bold uppercase tracking-normal text-slate-500 dark:text-slate-400">Brand</p>
              <p className="mt-1 font-bold text-slate-950 dark:text-white">{product.brand}</p>
            </div>
            <div className="surface-muted p-4">
              <p className="text-xs font-bold uppercase tracking-normal text-slate-500 dark:text-slate-400">Available</p>
              <p className="mt-1 font-bold text-slate-950 dark:text-white">{product.stock} units</p>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <div className="inline-flex h-12 w-36 items-center justify-between rounded-lg border border-slate-300 bg-white px-2 dark:border-slate-700 dark:bg-slate-950">
              <button type="button" className="icon-button h-8 w-8 border-0" onClick={() => setQuantity((value) => Math.max(1, value - 1))} aria-label="Decrease quantity">
                <Minus className="h-4 w-4" />
              </button>
              <span className="font-black">{quantity}</span>
              <button type="button" className="icon-button h-8 w-8 border-0" onClick={() => setQuantity((value) => Math.min(product.stock, value + 1))} aria-label="Increase quantity">
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <button className="btn-primary flex-1" type="button" onClick={() => addToCart(product, quantity)} disabled={product.stock === 0}>
              <ShoppingCart className="h-4 w-4" />
              Add to cart
            </button>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-lg border border-slate-200 p-4 dark:border-slate-800">
              <Truck className="h-5 w-5 text-coral" />
              <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">Fast dispatch on stocked items</span>
            </div>
            <div className="flex items-center gap-3 rounded-lg border border-slate-200 p-4 dark:border-slate-800">
              <BadgeCheck className="h-5 w-5 text-mint" />
              <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">Secure Stripe test payments</span>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-14 grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="surface p-6">
          <h2 className="text-2xl font-black text-slate-950 dark:text-white">Reviews</h2>
          <div className="mt-5 grid gap-4">
            {product.reviews?.length ? (
              product.reviews.map((review) => (
                <article key={review._id || review.name} className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
                  <div className="flex items-center justify-between gap-4">
                    <p className="font-bold text-slate-950 dark:text-white">{review.name}</p>
                    <Rating value={review.rating} />
                  </div>
                  <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{review.comment}</p>
                </article>
              ))
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">No written reviews yet.</p>
            )}
          </div>
        </div>

        <div className="surface p-6">
          <h2 className="text-2xl font-black text-slate-950 dark:text-white">Write a review</h2>
          {user ? (
            <form onSubmit={submitReview} className="mt-5 grid gap-4">
              <label className="grid gap-2">
                <span className="label">Rating</span>
                <select className="input" value={rating} onChange={(event) => setRating(event.target.value)}>
                  <option value="5">5 stars</option>
                  <option value="4">4 stars</option>
                  <option value="3">3 stars</option>
                  <option value="2">2 stars</option>
                  <option value="1">1 star</option>
                </select>
              </label>
              <label className="grid gap-2">
                <span className="label">Comment</span>
                <textarea className="input min-h-32" value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Share your experience" />
              </label>
              <button className="btn-primary w-max" type="submit">
                <Send className="h-4 w-4" />
                Submit review
              </button>
            </form>
          ) : (
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
              <Link to="/login" className="font-bold text-coral">Login</Link> to add a review.
            </p>
          )}
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-14">
          <div>
            <p className="eyebrow">Related</p>
            <h2 className="mt-2 text-3xl font-black text-slate-950 dark:text-white">More from {product.category}</h2>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
};
