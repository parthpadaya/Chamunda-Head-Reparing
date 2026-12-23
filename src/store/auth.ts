"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { useNotifications } from "@/store/notifications";
import { useSiteStore } from "@/store/site";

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
  login: (identifier: string, password: string, remember?: boolean) => Promise<AuthResult>;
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
  name: "Chamunda Admin",
};

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      hydrated: false,

      login: async (identifier, password, remember = true) => {
        try {
          const res = await fetch("/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ identifier, password, remember }),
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
        useSiteStore.getState().clearPrivateData();
        useNotifications.getState().clearPrivateNotifications();
        try {
          sessionStorage.removeItem("chr-recent-demo");
          sessionStorage.removeItem("chr-auth-session");
          localStorage.removeItem("chr-auth-demo");
        } catch {
          // Ignore storage cleanup errors
        }
        try {
          navigator.serviceWorker?.controller?.postMessage({ type: "CLEAR_USER_CACHE" });
        } catch {
          // Ignore SW cleanup errors
        }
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
          const nextUser = data.user ?? null;
          set({ user: nextUser, hydrated: true });
          if (!nextUser || nextUser.role !== "admin") {
            useSiteStore.getState().clearPrivateData();
          }
          if (!nextUser) {
            useNotifications.getState().clearPrivateNotifications();
          }
        } catch {
          // Ignore offline error
        }
      },
    }),
    {
      name: "chr-auth-session",
      storage: createJSONStorage(() => sessionStorage),
      skipHydration: true,
      // Zero PII written to browser storage; live session is always fetched from HttpOnly cookie via /api/auth/me
      partialize: () => ({}),
      onRehydrateStorage: () => () => {
        try {
          localStorage.removeItem("chr-auth-demo");
        } catch {
          // Ignore storage access errors
        }
        useAuth.setState({ hydrated: true });
      },
    },
  ),
);
