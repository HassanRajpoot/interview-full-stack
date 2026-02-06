"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { User } from "@/types";
import { api, clearToken, getToken, setToken } from "@/lib/api";

const AUTH_KEY = "auth_user";

function getStoredUser(): User | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

function storeUser(user: User | null): void {
  if (typeof window === "undefined") return;
  if (user) localStorage.setItem(AUTH_KEY, JSON.stringify(user));
  else localStorage.removeItem(AUTH_KEY);
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface SignUpInput {
  email: string;
  password: string;
  name?: string;
  role?: "admin" | "employee";
}

export function useAuth() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getToken();
    const stored = getStoredUser();
    if (token && stored) {
      setUser(stored);
    }
    setLoading(false);
  }, []);

  const login = useCallback(
    async (input: LoginInput) => {
      const data = await api<{ accessToken: string; user: User }>(
        "/auth/login",
        {
          method: "POST",
          body: JSON.stringify(input),
        }
      );
      setToken(data.accessToken, data.user);
      storeUser(data.user);
      setUser(data.user);
      router.push("/projects");
      return data;
    },
    [router]
  );

  const signUp = useCallback(
    async (input: SignUpInput) => {
      const data = await api<{ accessToken: string; user: User }>(
        "/auth/signup",
        {
          method: "POST",
          body: JSON.stringify(input),
        }
      );
      setToken(data.accessToken, data.user);
      storeUser(data.user);
      setUser(data.user);
      router.push("/projects");
      return data;
    },
    [router]
  );

  const logout = useCallback(() => {
    clearToken();
    storeUser(null);
    setUser(null);
    router.push("/login");
  }, [router]);

  const isAdmin = user?.role === "admin";

  return {
    user,
    loading,
    login,
    signUp,
    logout,
    isAdmin,
    isAuthenticated: !!user,
  };
}
