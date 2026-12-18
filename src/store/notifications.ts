"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { AppNotification } from "@/lib/site-defaults";

export interface ToastItem {
  id: string;
  category: AppNotification["category"];
  title: string;
  message: string;
  href?: string;
}

interface NotificationState {
  items: AppNotification[];
  toasts: ToastItem[];
  readIds: string[];
  knownIds: string[];
  hydrated: boolean;
  initializedFetch: boolean;
  syncNotifications: () => Promise<AppNotification[]>;
  pushToast: (toast: Omit<ToastItem, "id">) => void;
  dismissToast: (id: string) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  clearPrivateNotifications: () => void;
}

const MAX_STORED_IDS = 120;

function fireBrowserNotification(item: ToastItem) {
  try {
    if (typeof window === "undefined" || typeof window.Notification === "undefined") return;
    if (window.Notification.permission !== "granted") return;
    const n = new window.Notification(item.title, {
      body: item.message,
      icon: "/images/hero-head.jpg",
    });
    if (item.href) {
      n.onclick = () => {
        window.focus();
        window.location.href = item.href!;
      };
    }
  } catch {
    // Ignore browser notification errors in restricted contexts
  }
}

export const useNotifications = create<NotificationState>()(
  persist(
    (set, get) => ({
      items: [],
      toasts: [],
      readIds: [],
      knownIds: [],
      hydrated: false,
      initializedFetch: false,

      syncNotifications: async () => {
        try {
          const res = await fetch("/api/notifications", { cache: "no-store" });
          if (!res.ok) return [];
          const data = (await res.json()) as { notifications?: AppNotification[] };
          const incoming = Array.isArray(data.notifications) ? data.notifications : [];

          const { knownIds, initializedFetch } = get();
          const knownSet = new Set(knownIds);
          const nowMs = Date.now();

          const freshToasts: AppNotification[] = [];
          for (const item of incoming) {
            if (knownSet.has(item.id)) continue;
            const ageMs = nowMs - new Date(item.createdAt).getTime();
            // On first page load for a new browser, only toast very recent alerts (<45s);
            // after initial sync, toast every newly arriving notification.
            if (initializedFetch || ageMs < 45_000) {
              freshToasts.push(item);
            }
          }

          const nextKnown = [
            ...incoming.map((n) => n.id),
            ...knownIds.filter((id) => !incoming.some((n) => n.id === id)),
          ].slice(0, MAX_STORED_IDS);

          if (freshToasts.length > 0) {
            for (const t of freshToasts.slice(0, 2)) {
              fireBrowserNotification(t);
            }
          }

          set((s) => ({
            items: incoming,
            knownIds: nextKnown,
            initializedFetch: true,
            toasts:
              freshToasts.length > 0
                ? [
                    ...freshToasts.slice(0, 3).map((t) => ({
                      id: t.id,
                      category: t.category,
                      title: t.title,
                      message: t.message,
                      href: t.href,
                    })),
                    ...s.toasts.filter((x) => !freshToasts.some((f) => f.id === x.id)),
                  ].slice(0, 4)
                : s.toasts,
          }));

          return freshToasts;
        } catch {
          return [];
        }
      },

      pushToast: (toast) => {
        const id = `toast-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
        const entry: ToastItem = { ...toast, id };
        set((s) => ({
          toasts: [entry, ...s.toasts].slice(0, 4),
        }));
      },

      dismissToast: (id) =>
        set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

      markRead: (id) =>
        set((s) => ({
          readIds: s.readIds.includes(id)
            ? s.readIds
            : [id, ...s.readIds].slice(0, MAX_STORED_IDS),
        })),

      markAllRead: () =>
        set((s) => {
          const allIds = s.items.map((n) => n.id);
          const merged = Array.from(new Set([...allIds, ...s.readIds])).slice(0, MAX_STORED_IDS);
          return { readIds: merged };
        }),

      clearPrivateNotifications: () =>
        set((s) => ({
          items: s.items.filter((n) => n.audience === "public"),
          toasts: [],
        })),
    }),
    {
      name: "chr-notifications-v1",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (s) => ({ readIds: s.readIds, knownIds: s.knownIds }),
      onRehydrateStorage: () => () => useNotifications.setState({ hydrated: true }),
    },
  ),
);
