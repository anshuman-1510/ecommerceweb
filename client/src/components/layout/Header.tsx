import {
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Search,
  ShoppingBag,
  ShoppingCart,
  Sun,
  UserRound,
  X
} from "lucide-react";
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { useTheme } from "../../context/ThemeContext";

const navItems = [
  { label: "Shop", to: "/products" },
  { label: "Categories", to: "/products?focus=categories" },
  { label: "Orders", to: "/dashboard" }
];

export const Header = () => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const { user, isAdmin, logout } = useAuth();
  const { totalItems } = useCart();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const submitSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = search.trim();
    navigate(query ? `/products?search=${encodeURIComponent(query)}` : "/products");
    setOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
      <div className="container-shell">
        <div className="flex min-h-20 items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3" aria-label="Commerce Studio home">
            <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-ink text-white dark:bg-white dark:text-slate-950">
              <ShoppingBag className="h-6 w-6" />
            </span>
            <span className="hidden sm:block">
              <span className="block text-base font-black leading-none text-slate-950 dark:text-white">Commerce</span>
              <span className="block text-xs font-semibold text-coral">Studio</span>
            </span>
          </Link>

          <form onSubmit={submitSearch} className="hidden min-w-0 flex-1 md:block">
            <label className="relative block">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="input pl-11"
                placeholder="Search products, brands, categories"
              />
            </label>
          </form>

          <nav className="hidden items-center gap-1 lg:flex">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm font-semibold transition ${
                    isActive
                      ? "bg-slate-100 text-slate-950 dark:bg-slate-800 dark:text-white"
                      : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button type="button" className="icon-button" title="Toggle theme" aria-label="Toggle theme" onClick={toggleTheme}>
              {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <Link to="/cart" className="icon-button relative" title="Cart" aria-label="Cart">
              <ShoppingCart className="h-5 w-5" />
              {totalItems > 0 && (
                <span className="absolute -right-2 -top-2 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-coral px-1 text-xs font-black text-white">
                  {totalItems}
                </span>
              )}
            </Link>
            {user ? (
              <>
                {isAdmin && (
                  <Link to="/admin" className="icon-button hidden sm:inline-flex" title="Admin dashboard" aria-label="Admin dashboard">
                    <LayoutDashboard className="h-5 w-5" />
                  </Link>
                )}
                <Link to="/dashboard" className="icon-button hidden sm:inline-flex" title="Account" aria-label="Account">
                  <UserRound className="h-5 w-5" />
                </Link>
                <button type="button" className="icon-button hidden sm:inline-flex" title="Logout" aria-label="Logout" onClick={logout}>
                  <LogOut className="h-5 w-5" />
                </button>
              </>
            ) : (
              <Link to="/login" className="btn-primary hidden sm:inline-flex">
                Login
              </Link>
            )}
            <button type="button" className="icon-button lg:hidden" title="Menu" aria-label="Menu" onClick={() => setOpen((value) => !value)}>
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {open && (
          <div className="space-y-4 border-t border-slate-200 py-4 dark:border-slate-800 lg:hidden">
            <form onSubmit={submitSearch}>
              <label className="relative block">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="input pl-11"
                  placeholder="Search products"
                />
              </label>
            </form>
            <nav className="grid gap-2">
              {navItems.map((item) => (
                <Link key={item.to} to={item.to} className="rounded-lg px-3 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800" onClick={() => setOpen(false)}>
                  {item.label}
                </Link>
              ))}
              {isAdmin && (
                <Link to="/admin" className="rounded-lg px-3 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800" onClick={() => setOpen(false)}>
                  Admin
                </Link>
              )}
              {!user ? (
                <Link to="/login" className="btn-primary mt-1" onClick={() => setOpen(false)}>
                  Login
                </Link>
              ) : (
                <button type="button" className="btn-secondary justify-start" onClick={logout}>
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};
