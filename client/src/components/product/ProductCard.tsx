import { Heart, ShoppingCart } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { formatCurrency } from "../../services/api";
import type { Product } from "../../types";
import { Rating } from "../ui/Rating";

export const ProductCard = ({ product }: { product: Product }) => {
  const { addToCart } = useCart();

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="surface group overflow-hidden"
    >
      <Link to={`/products/${product._id}`} className="block">
        <div className="relative aspect-[4/3] overflow-hidden bg-slate-100 dark:bg-slate-800">
          <img
            src={product.images[0]}
            alt={product.title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            loading="lazy"
          />
          {product.bestSeller && (
            <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-950 shadow-sm dark:bg-slate-950 dark:text-white">
              Best seller
            </span>
          )}
          <button
            type="button"
            title="Save to wishlist"
            aria-label="Save to wishlist"
            className="icon-button absolute right-3 top-3 h-9 w-9"
            onClick={(event) => {
              event.preventDefault();
            }}
          >
            <Heart className="h-4 w-4" />
          </button>
        </div>
      </Link>
      <div className="space-y-3 p-4">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-bold uppercase tracking-normal text-mint">{product.category}</span>
          <span className="text-xs text-slate-500 dark:text-slate-400">{product.brand}</span>
        </div>
        <Link to={`/products/${product._id}`} className="block">
          <h3 className="line-clamp-2 min-h-12 text-base font-bold leading-6 text-slate-950 transition hover:text-coral dark:text-white">
            {product.title}
          </h3>
        </Link>
        <Rating value={product.rating} count={product.numReviews} />
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-lg font-black text-slate-950 dark:text-white">{formatCurrency(product.price)}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
            </p>
          </div>
          <button
            type="button"
            className="icon-button h-11 w-11 bg-ink text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-slate-950"
            title="Add to cart"
            aria-label={`Add ${product.title} to cart`}
            disabled={product.stock === 0}
            onClick={() => addToCart(product)}
          >
            <ShoppingCart className="h-5 w-5" />
          </button>
        </div>
      </div>
    </motion.article>
  );
};
