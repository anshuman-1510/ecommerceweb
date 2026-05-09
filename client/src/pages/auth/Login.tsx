import { LockKeyhole, Mail } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("customer@commerce.test");
  const [password, setPassword] = useState("Customer123!");
  const [submitting, setSubmitting] = useState(false);
  const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname || "/dashboard";

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      await login(email, password);
      toast.success("Welcome back");
      navigate(from, { replace: true });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="container-shell grid min-h-[calc(100vh-160px)] place-items-center py-10">
      <section className="surface w-full max-w-md p-6">
        <p className="eyebrow">Account</p>
        <h1 className="mt-2 text-3xl font-black text-slate-950 dark:text-white">Login</h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Demo customer credentials are prefilled.</p>
        <form onSubmit={submit} className="mt-6 grid gap-4">
          <label className="grid gap-2">
            <span className="label">Email</span>
            <span className="relative">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input className="input pl-11" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
            </span>
          </label>
          <label className="grid gap-2">
            <span className="label">Password</span>
            <span className="relative">
              <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input className="input pl-11" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
            </span>
          </label>
          <button className="btn-primary w-full" type="submit" disabled={submitting}>
            {submitting ? "Logging in..." : "Login"}
          </button>
        </form>
        <p className="mt-5 text-sm text-slate-500 dark:text-slate-400">
          New here? <Link to="/signup" className="font-bold text-coral">Create an account</Link>
        </p>
      </section>
    </main>
  );
};
