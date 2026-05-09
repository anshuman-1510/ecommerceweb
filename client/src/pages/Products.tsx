import { Filter, Search, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ProductCard } from "../components/product/ProductCard";
import { EmptyState } from "../components/ui/EmptyState";
import { ProductCardSkeleton } from "../components/ui/Skeleton";
import { apiFetch } from "../services/api";
import type { ProductsResponse } from "../types";

type FilterOptions = {
  categories: string[];
  brands: string[];
};

export const Products = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [data, setData] = useState<ProductsResponse | null>(null);
  const [options, setOptions] = useState<FilterOptions>({ categories: [], brands: [] });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(params.get("search") || "");
  const [category, setCategory] = useState(params.get("category") || "All");
  const [brand, setBrand] = useState(params.get("brand") || "All");
  const [minPrice, setMinPrice] = useState(params.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(params.get("maxPrice") || "");
  const [rating, setRating] = useState(params.get("rating") || "");
  const [sort, setSort] = useState(params.get("sort") || "-createdAt");

  const queryString = useMemo(() => {
    const next = new URLSearchParams();
    if (search) next.set("search", search);
    if (category !== "All") next.set("category", category);
    if (brand !== "All") next.set("brand", brand);
    if (minPrice) next.set("minPrice", minPrice);
    if (maxPrice) next.set("maxPrice", maxPrice);
    if (rating) next.set("rating", rating);
    if (sort) next.set("sort", sort);
    return next.toString();
  }, [brand, category, maxPrice, minPrice, params, rating, search, sort]);

  useEffect(() => {
    const loadOptions = async () => {
      const response = await apiFetch<FilterOptions>("/products/meta/filters");
      setOptions(response);
    };

    loadOptions();
  }, []);

  useEffect(() => {
    const loadProducts = async () => {
      setLoading(true);
      try {
        const response = await apiFetch<ProductsResponse>(`/products?${params.toString()}`);
        setData(response);
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, [params]);

  useEffect(() => {
    setSearch(params.get("search") || "");
    setCategory(params.get("category") || "All");
    setBrand(params.get("brand") || "All");
    setMinPrice(params.get("minPrice") || "");
    setMaxPrice(params.get("maxPrice") || "");
    setRating(params.get("rating") || "");
    setSort(params.get("sort") || "-createdAt");
  }, [params]);

  const applyFilters = (event?: React.FormEvent) => {
    event?.preventDefault();
    navigate(`/products?${queryString}`);
  };

  const clearFilters = () => {
    navigate("/products");
  };

  return (
    <main className="container-shell py-10">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className="eyebrow">Shop catalog</p>
          <h1 className="mt-2 text-4xl font-black text-slate-950 dark:text-white">Products</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Search, filter, compare, and add products to your cart.</p>
        </div>
        <form onSubmit={applyFilters} className="flex w-full gap-2 lg:max-w-lg">
          <label className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} className="input pl-11" placeholder="Search products" />
          </label>
          <button className="btn-primary" type="submit">
            <Search className="h-4 w-4" />
            Search
          </button>
        </form>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[280px_1fr]">
        <aside className="surface h-max p-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-black text-slate-950 dark:text-white">
              <SlidersHorizontal className="h-5 w-5" />
              Filters
            </h2>
            <button className="icon-button h-9 w-9" type="button" onClick={clearFilters} title="Clear filters" aria-label="Clear filters">
              <X className="h-4 w-4" />
            </button>
          </div>
          <form onSubmit={applyFilters} className="mt-5 grid gap-4">
            <label className="grid gap-2">
              <span className="label">Category</span>
              <select className="input" value={category} onChange={(event) => setCategory(event.target.value)}>
                <option>All</option>
                {options.categories.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label className="grid gap-2">
              <span className="label">Brand</span>
              <select className="input" value={brand} onChange={(event) => setBrand(event.target.value)}>
                <option>All</option>
                {options.brands.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="grid gap-2">
                <span className="label">Min</span>
                <input className="input" inputMode="numeric" value={minPrice} onChange={(event) => setMinPrice(event.target.value)} placeholder="0" />
              </label>
              <label className="grid gap-2">
                <span className="label">Max</span>
                <input className="input" inputMode="numeric" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} placeholder="15000" />
              </label>
            </div>
            <label className="grid gap-2">
              <span className="label">Rating</span>
              <select className="input" value={rating} onChange={(event) => setRating(event.target.value)}>
                <option value="">Any rating</option>
                <option value="4">4 stars and up</option>
                <option value="4.5">4.5 stars and up</option>
              </select>
            </label>
            <label className="grid gap-2">
              <span className="label">Sort</span>
              <select className="input" value={sort} onChange={(event) => setSort(event.target.value)}>
                <option value="-createdAt">Newest</option>
                <option value="price">Price: low to high</option>
                <option value="-price">Price: high to low</option>
                <option value="-rating">Top rated</option>
              </select>
            </label>
            <button className="btn-primary w-full" type="submit">
              <Filter className="h-4 w-4" />
              Apply filters
            </button>
          </form>
        </aside>

        <section>
          <div className="mb-5 flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
              {loading ? "Loading products" : `${data?.total || 0} products found`}
            </p>
          </div>
          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 9 }).map((_, index) => (
                <ProductCardSkeleton key={index} />
              ))}
            </div>
          ) : data?.products.length ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {data.products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          ) : (
            <EmptyState title="No products found" message="Try adjusting the filters or search terms." actionLabel="Reset catalog" actionTo="/products" />
          )}
        </section>
      </div>
    </main>
  );
};
