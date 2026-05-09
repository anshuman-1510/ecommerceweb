import { LockKeyhole, Mail, UserRound } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export const Signup = () => {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      await signup(name, email, password);
      toast.success("Account created");
      navigate("/dashboard");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Signup failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="container-shell grid min-h-[calc(100vh-160px)] place-items-center py-10">
      <section className="surface w-full max-w-md p-6">
        <p className="eyebrow">Account</p>
        <h1 className="mt-2 text-3xl font-black text-slate-950 dark:text-white">Create account</h1>
        <form onSubmit={submit} className="mt-6 grid gap-4">
          <label className="grid gap-2">
            <span className="label">Name</span>
            <span className="relative">
              <UserRound className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input className="input pl-11" value={name} onChange={(event) => setName(event.target.value)} required />
            </span>
          </label>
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
              <input className="input pl-11" type="password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={6} required />
            </span>
          </label>
          <button className="btn-primary w-full" type="submit" disabled={submitting}>
            {submitting ? "Creating..." : "Sign up"}
          </button>
        </form>
        <p className="mt-5 text-sm text-slate-500 dark:text-slate-400">
          Already have an account? <Link to="/login" className="font-bold text-coral">Login</Link>
        </p>
      </section>
    </main>
  );
};
