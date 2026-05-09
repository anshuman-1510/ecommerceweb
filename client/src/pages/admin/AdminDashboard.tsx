import { BarChart3, Edit3, PackagePlus, RefreshCcw, Trash2, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { apiFetch, formatCurrency } from "../../services/api";
import type { Analytics, Order, OrderStatus, PaymentStatus, Product, ProductsResponse } from "../../types";

type ProductForm = {
  title: string;
  description: string;
  price: string;
  images: string;
  category: string;
  brand: string;
  rating: string;
  stock: string;
  featured: boolean;
  bestSeller: boolean;
};

const blankForm: ProductForm = {
  title: "",
  description: "",
  price: "",
  images: "",
  category: "",
  brand: "",
  rating: "4.5",
  stock: "20",
  featured: false,
  bestSeller: false
};

const formFromProduct = (product: Product): ProductForm => ({
  title: product.title,
  description: product.description,
  price: String(product.price),
  images: product.images.join("\n"),
  category: product.category,
  brand: product.brand,
  rating: String(product.rating),
  stock: String(product.stock),
  featured: product.featured,
  bestSeller: product.bestSeller
});

const productPayload = (form: ProductForm) => ({
  title: form.title,
  description: form.description,
  price: Number(form.price),
  images: form.images
    .split(/\n|,/)
    .map((image) => image.trim())
    .filter(Boolean),
  category: form.category,
  brand: form.brand,
  rating: Number(form.rating),
  stock: Number(form.stock),
  featured: form.featured,
  bestSeller: form.bestSeller
});

const overviewCards = (analytics: Analytics | null) => [
  { icon: BarChart3, value: formatCurrency(analytics?.totalSales || 0), label: "Total sales" },
  { icon: Users, value: analytics?.totalUsers || 0, label: "Customers" },
  { icon: PackagePlus, value: analytics?.totalProducts || 0, label: "Products" },
  { icon: RefreshCcw, value: analytics?.totalOrders || 0, label: "Orders" }
];

export const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeTab, setActiveTab] = useState<"overview" | "products" | "orders">("overview");
  const [form, setForm] = useState<ProductForm>(blankForm);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  const revenueByStatus = useMemo(() => {
    return orders.reduce<Record<OrderStatus, number>>(
      (acc, order) => {
        acc[order.status] += order.totalPrice;
        return acc;
      },
      { Pending: 0, Shipped: 0, Delivered: 0 }
    );
  }, [orders]);

  const loadAdmin = async () => {
    setLoading(true);
    try {
      const [analyticsResponse, productsResponse, ordersResponse] = await Promise.all([
        apiFetch<Analytics>("/orders/analytics"),
        apiFetch<ProductsResponse>("/products?limit=100&sort=-createdAt"),
        apiFetch<Order[]>("/orders")
      ]);
      setAnalytics(analyticsResponse);
      setProducts(productsResponse.products);
      setOrders(ordersResponse);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdmin();
  }, []);

  const updateForm = (field: keyof ProductForm, value: string | boolean) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const submitProduct = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      if (editingProduct) {
        await apiFetch<Product>(`/products/${editingProduct._id}`, {
          method: "PUT",
          body: JSON.stringify(productPayload(form))
        });
        toast.success("Product updated");
      } else {
        await apiFetch<Product>("/products", {
          method: "POST",
          body: JSON.stringify(productPayload(form))
        });
        toast.success("Product added");
      }
      setForm(blankForm);
      setEditingProduct(null);
      await loadAdmin();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save product");
    }
  };

  const editProduct = (product: Product) => {
    setEditingProduct(product);
    setForm(formFromProduct(product));
    setActiveTab("products");
  };

  const deleteProduct = async (product: Product) => {
    if (!window.confirm(`Delete ${product.title}?`)) return;
    try {
      await apiFetch(`/products/${product._id}`, { method: "DELETE" });
      toast.success("Product deleted");
      await loadAdmin();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete product");
    }
  };

  const updateOrder = async (orderId: string, payload: Partial<Pick<Order, "status" | "paymentStatus">>) => {
    try {
      const updated = await apiFetch<Order>(`/orders/${orderId}/status`, {
        method: "PATCH",
        body: JSON.stringify(payload)
      });
      setOrders((current) => current.map((order) => (order._id === orderId ? updated : order)));
      await loadAdmin();
      toast.success("Order updated");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update order");
    }
  };

  return (
    <main className="container-shell py-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Admin</p>
          <h1 className="mt-2 text-4xl font-black text-slate-950 dark:text-white">Operations dashboard</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Manage catalog, orders, stock, and sales performance.</p>
        </div>
        <button className="btn-secondary" type="button" onClick={loadAdmin}>
          <RefreshCcw className="h-4 w-4" />
          Refresh
        </button>
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        {[
          ["overview", "Overview"],
          ["products", "Products"],
          ["orders", "Orders"]
        ].map(([id, label]) => (
          <button
            key={id}
            className={`rounded-lg px-4 py-2 text-sm font-bold transition ${
              activeTab === id ? "bg-ink text-white dark:bg-white dark:text-slate-950" : "bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            }`}
            type="button"
            onClick={() => setActiveTab(id as "overview" | "products" | "orders")}
          >
            {label}
          </button>
        ))}
      </div>

      {activeTab === "overview" && (
        <section className="mt-8 grid gap-6">
          <div className="grid gap-4 md:grid-cols-4">
            {overviewCards(analytics).map(({ icon: Icon, value, label }) => (
              <div key={label} className="surface p-5">
                <Icon className="h-6 w-6 text-coral" />
                <p className="mt-4 text-2xl font-black text-slate-950 dark:text-white">{value}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
              </div>
            ))}
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="surface p-5">
              <h2 className="text-xl font-black text-slate-950 dark:text-white">Revenue by fulfillment</h2>
              <div className="mt-5 grid gap-4">
                {(Object.keys(revenueByStatus) as OrderStatus[]).map((status) => (
                  <div key={status}>
                    <div className="flex justify-between text-sm font-bold text-slate-600 dark:text-slate-300">
                      <span>{status}</span>
                      <span>{formatCurrency(revenueByStatus[status])}</span>
                    </div>
                    <div className="mt-2 h-2 rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-2 rounded-full bg-coral"
                        style={{
                          width: `${Math.min(100, (revenueByStatus[status] / Math.max(1, analytics?.totalSales || 1)) * 100)}%`
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="surface p-5">
              <h2 className="text-xl font-black text-slate-950 dark:text-white">Low stock</h2>
              <div className="mt-5 grid gap-3">
                {analytics?.lowStockProducts.length ? (
                  analytics.lowStockProducts.map((product) => (
                    <div key={product._id} className="flex items-center gap-3">
                      <img src={product.images[0]} alt={product.title} className="h-12 w-12 rounded-lg object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-slate-950 dark:text-white">{product.title}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{product.stock} left</p>
                      </div>
                      <button className="icon-button h-9 w-9" type="button" onClick={() => editProduct(product)} title="Edit product" aria-label="Edit product">
                        <Edit3 className="h-4 w-4" />
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-500 dark:text-slate-400">No low stock products.</p>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {activeTab === "products" && (
        <section className="mt-8 grid gap-6 lg:grid-cols-[420px_1fr]">
          <form onSubmit={submitProduct} className="surface h-max p-5">
            <h2 className="text-xl font-black text-slate-950 dark:text-white">{editingProduct ? "Edit product" : "Add product"}</h2>
            <div className="mt-5 grid gap-4">
              {[
                ["title", "Title"],
                ["brand", "Brand"],
                ["category", "Category"],
                ["price", "Price"],
                ["rating", "Rating"],
                ["stock", "Stock"]
              ].map(([field, label]) => (
                <label key={field} className="grid gap-2">
                  <span className="label">{label}</span>
                  <input className="input" value={form[field as keyof ProductForm] as string} onChange={(event) => updateForm(field as keyof ProductForm, event.target.value)} required />
                </label>
              ))}
              <label className="grid gap-2">
                <span className="label">Description</span>
                <textarea className="input min-h-28" value={form.description} onChange={(event) => updateForm("description", event.target.value)} required />
              </label>
              <label className="grid gap-2">
                <span className="label">Images</span>
                <textarea className="input min-h-28" value={form.images} onChange={(event) => updateForm("images", event.target.value)} placeholder="One image URL per line" required />
              </label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 text-sm font-bold">
                  <input type="checkbox" checked={form.featured} onChange={(event) => updateForm("featured", event.target.checked)} />
                  Featured
                </label>
                <label className="flex items-center gap-2 text-sm font-bold">
                  <input type="checkbox" checked={form.bestSeller} onChange={(event) => updateForm("bestSeller", event.target.checked)} />
                  Best seller
                </label>
              </div>
              <div className="flex gap-3">
                <button className="btn-primary flex-1" type="submit">{editingProduct ? "Save changes" : "Add product"}</button>
                {editingProduct && (
                  <button
                    className="btn-secondary"
                    type="button"
                    onClick={() => {
                      setEditingProduct(null);
                      setForm(blankForm);
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          </form>

          <div className="surface overflow-hidden">
            <div className="border-b border-slate-200 p-5 dark:border-slate-800">
              <h2 className="text-xl font-black text-slate-950 dark:text-white">Catalog</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-normal text-slate-500 dark:bg-slate-900 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-3">Product</th>
                    <th className="px-5 py-3">Category</th>
                    <th className="px-5 py-3">Price</th>
                    <th className="px-5 py-3">Stock</th>
                    <th className="px-5 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {products.map((product) => (
                    <tr key={product._id}>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <img src={product.images[0]} alt={product.title} className="h-12 w-12 rounded-lg object-cover" />
                          <div>
                            <p className="font-bold text-slate-950 dark:text-white">{product.title}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{product.brand}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-slate-600 dark:text-slate-300">{product.category}</td>
                      <td className="px-5 py-4 font-bold">{formatCurrency(product.price)}</td>
                      <td className="px-5 py-4">{product.stock}</td>
                      <td className="px-5 py-4">
                        <div className="flex gap-2">
                          <button className="icon-button h-9 w-9" type="button" onClick={() => editProduct(product)} title="Edit product" aria-label="Edit product">
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button className="icon-button h-9 w-9" type="button" onClick={() => deleteProduct(product)} title="Delete product" aria-label="Delete product">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {activeTab === "orders" && (
        <section className="surface mt-8 overflow-hidden">
          <div className="border-b border-slate-200 p-5 dark:border-slate-800">
            <h2 className="text-xl font-black text-slate-950 dark:text-white">Orders</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-normal text-slate-500 dark:bg-slate-900 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3">Order</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Total</th>
                  <th className="px-5 py-3">Payment</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {orders.map((order) => {
                  const customer = typeof order.user === "string" ? { name: "Customer", email: "" } : order.user;
                  return (
                    <tr key={order._id}>
                      <td className="px-5 py-4 font-black text-slate-950 dark:text-white">#{order._id.slice(-8).toUpperCase()}</td>
                      <td className="px-5 py-4">
                        <p className="font-bold text-slate-950 dark:text-white">{customer.name}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{customer.email}</p>
                      </td>
                      <td className="px-5 py-4 font-bold">{formatCurrency(order.totalPrice)}</td>
                      <td className="px-5 py-4">
                        <select className="input max-w-40 py-2" value={order.paymentStatus} onChange={(event) => updateOrder(order._id, { paymentStatus: event.target.value as PaymentStatus })}>
                          <option>Pending</option>
                          <option>Paid</option>
                          <option>Failed</option>
                        </select>
                      </td>
                      <td className="px-5 py-4">
                        <select className="input max-w-40 py-2" value={order.status} onChange={(event) => updateOrder(order._id, { status: event.target.value as OrderStatus })}>
                          <option>Pending</option>
                          <option>Shipped</option>
                          <option>Delivered</option>
                        </select>
                      </td>
                      <td className="px-5 py-4 text-slate-600 dark:text-slate-300">{new Date(order.createdAt).toLocaleDateString()}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {!loading && !orders.length && (
            <div className="p-5 text-sm text-slate-500 dark:text-slate-400">No orders yet.</div>
          )}
        </section>
      )}
    </main>
  );
};
