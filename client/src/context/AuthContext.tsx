import { createContext, useContext, useMemo, useState } from "react";
import { apiFetch } from "../services/api";
import type { User } from "../types";

type AuthResponse = {
  user: User;
  token: string;
};

type AuthContextValue = {
  user: User | null;
  token: string | null;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const storedUser = () => {
  const raw = localStorage.getItem("commerce_user");
  return raw ? (JSON.parse(raw) as User) : null;
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(storedUser);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("commerce_token"));

  const persistSession = (payload: AuthResponse) => {
    localStorage.setItem("commerce_token", payload.token);
    localStorage.setItem("commerce_user", JSON.stringify(payload.user));
    setToken(payload.token);
    setUser(payload.user);
  };

  const login = async (email: string, password: string) => {
    const payload = await apiFetch<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });
    persistSession(payload);
  };

  const signup = async (name: string, email: string, password: string) => {
    const payload = await apiFetch<AuthResponse>("/auth/signup", {
      method: "POST",
      body: JSON.stringify({ name, email, password })
    });
    persistSession(payload);
  };

  const logout = () => {
    localStorage.removeItem("commerce_token");
    localStorage.removeItem("commerce_user");
    setToken(null);
    setUser(null);
  };

  const value = useMemo(
    () => ({
      user,
      token,
      isAdmin: user?.role === "admin",
      login,
      signup,
      logout
    }),
    [token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
};
