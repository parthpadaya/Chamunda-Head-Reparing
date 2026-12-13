"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type UserRole = "customer" | "admin";

export interface AuthUser {
  name: string;
  mobile: string;
  email?: string;
  role: UserRole;
  signedInAt: string;
}

interface AuthResult {
  ok: boolean;
  error?: string;
}

interface AuthState {
  user: AuthUser | null;
  hydrated: boolean;
  login: (identifier: string, password: string) => Promise<AuthResult>;
  registerAccount: (data: {
    name: string;
    mobile: string;
    email?: string;
    password: string;
    confirmPassword?: string;
  }) => Promise<AuthResult>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

export const DEMO_LOGIN = {
  identifier: "9825035374",
  password: "chamunda123",
  name: "Demo Customer",
  email: "demo@chamundahead.in",
};

export const DEMO_ADMIN = {
  identifier: "admin@chamundahead.in",
  mobile: "9825035374",
  password: "admin@123",
  name: "Chamunda Admin",
};

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      hydrated: false,

      login: async (identifier, password) => {
        try {
          const res = await fetch("/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ identifier, password }),
          });
          const data = (await res.json()) as { ok?: boolean; user?: AuthUser; error?: string };
          if (!res.ok || !data.user) {
            return { ok: false, error: data.error ?? "Unable to sign in." };
          }
          set({ user: data.user });
          return { ok: true };
        } catch {
          return { ok: false, error: "Network error while signing in." };
        }
      },

      registerAccount: async (input) => {
        try {
          const res = await fetch("/api/auth/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(input),
          });
          const data = (await res.json()) as { ok?: boolean; user?: AuthUser; error?: string };
          if (!res.ok || !data.user) {
            return { ok: false, error: data.error ?? "Unable to create account." };
          }
          set({ user: data.user });
          return { ok: true };
        } catch {
          return { ok: false, error: "Network error while creating account." };
        }
      },

      logout: async () => {
        set({ user: null });
        try {
          await fetch("/api/auth/logout", { method: "POST" });
        } catch {
          // Ignore network error on logout
        }
      },

      refreshSession: async () => {
        try {
          const res = await fetch("/api/auth/me", { cache: "no-store" });
          if (!res.ok) return;
          const data = (await res.json()) as { user: AuthUser | null };
          set({ user: data.user ?? null });
        } catch {
          // Ignore offline error
        }
      },
    }),
    {
      name: "chr-auth-demo",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (s) => ({ user: s.user }),
      onRehydrateStorage: () => () => useAuth.setState({ hydrated: true }),
    },
  ),
);
