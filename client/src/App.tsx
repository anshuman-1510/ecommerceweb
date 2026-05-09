import { Route, Routes } from "react-router-dom";
import { Footer } from "./components/layout/Footer";
import { Header } from "./components/layout/Header";
import { ProtectedRoute } from "./components/layout/ProtectedRoute";
import { AdminDashboard } from "./pages/admin/AdminDashboard";
import { Login } from "./pages/auth/Login";
import { Signup } from "./pages/auth/Signup";
import { Cart } from "./pages/Cart";
import { Checkout } from "./pages/Checkout";
import { Home } from "./pages/Home";
import { ProductDetails } from "./pages/ProductDetails";
import { Products } from "./pages/Products";
import { UserDashboard } from "./pages/UserDashboard";

const NotFound = () => (
  <main className="container-shell grid min-h-[60vh] place-items-center py-10 text-center">
    <div>
      <p className="eyebrow">404</p>
      <h1 className="mt-2 text-4xl font-black text-slate-950 dark:text-white">Page not found</h1>
      <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">The page you are looking for does not exist.</p>
    </div>
  </main>
);

export default function App() {
  return (
    <div className="flex min-h-screen flex-col bg-cloud text-slate-950 transition-colors dark:bg-slate-950 dark:text-white">
      <Header />
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetails />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/dashboard" element={<UserDashboard />} />
          </Route>
          <Route element={<ProtectedRoute adminOnly />}>
            <Route path="/admin" element={<AdminDashboard />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
      <Footer />
    </div>
  );
}
