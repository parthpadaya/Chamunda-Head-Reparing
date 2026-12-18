"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { searchProducts } from "@/data/products";
import {
  AVAILABLE_IMAGES,
  DEFAULT_BUSINESS,
  DEFAULT_HERO,
  buildTelUrl,
  buildWaUrl,
  createDefaultSnapshot,
  type AdminSiteSnapshot,
  type BusinessSettings,
  type ContactMessageRecord,
  type HeroSettings,
  type LoginEventRecord,
  type OrderItemLine,
  type OrderRecord,
  type PublicUserSummary,
  type RepairEnquiryRecord,
  type ReviewItem,
  type SiteDataSnapshot,
} from "@/lib/site-defaults";
import type { GalleryItem, Product, Service, TrackingRecord } from "@/types";
import type { ContactValues, RepairFormValues } from "@/lib/schemas";
import { useNotifications } from "@/store/notifications";

export {
  AVAILABLE_IMAGES,
  DEFAULT_BUSINESS,
  DEFAULT_HERO,
  buildTelUrl,
  buildWaUrl,
  type AdminSiteSnapshot,
  type BusinessSettings,
  type ContactMessageRecord,
  type HeroSettings,
  type LoginEventRecord,
  type OrderItemLine,
  type OrderRecord,
  type PublicUserSummary,
  type RepairEnquiryRecord,
  type ReviewItem,
  type SiteDataSnapshot,
};

interface SiteState extends SiteDataSnapshot {
  users: PublicUserSummary[];
  loginEvents: LoginEventRecord[];
  dbConnected: boolean;
  hydrated: boolean;
  syncing: boolean;
  lastSyncedAt: string | null;
  syncError: string | null;
  syncFromServer: () => Promise<void>;
  syncAdminFromServer: () => Promise<"ok" | "unauthorized" | "error">;
  // Products
  addProduct: (p: Omit<Product, "id" | "slug" | "isDemo">) => Product;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  // Services
  addService: (s: Service) => void;
  updateService: (slug: string, patch: Partial<Service>) => void;
  deleteService: (slug: string) => void;
  // Gallery & Before/After
  addGalleryItem: (item: Omit<GalleryItem, "id" | "isPlaceholder">) => void;
  updateGalleryItem: (id: string, patch: Partial<GalleryItem>) => void;
  deleteGalleryItem: (id: string) => void;
  setBeforeAfter: (before: string, after: string) => void;
  // Reviews
  addReview: (r: ReviewItem) => void;
  updateReview: (index: number, patch: Partial<ReviewItem>) => void;
  deleteReview: (index: number) => void;
  // Tracking
  addTracking: (t: TrackingRecord) => void;
  updateTracking: (reference: string, patch: Partial<TrackingRecord>) => void;
  deleteTracking: (reference: string) => void;
  // Enquiries, Messages & Orders
  addEnquiry: (values: RepairFormValues, fileNames: string[], reference: string) => void;
  updateEnquiryStatus: (id: string, status: RepairEnquiryRecord["status"]) => void;
  convertEnquiryToTracking: (id: string) => void;
  deleteEnquiry: (id: string) => void;
  addMessage: (values: ContactValues) => void;
  updateMessageStatus: (id: string, status: ContactMessageRecord["status"]) => void;
  deleteMessage: (id: string) => void;
  addOrder: (order: OrderRecord) => void;
  updateOrderStatus: (id: string, status: OrderRecord["status"]) => void;
  deleteOrder: (id: string) => void;
  // Business & Hero
  updateBusiness: (patch: Partial<BusinessSettings>) => void;
  updateHero: (patch: Partial<HeroSettings>) => void;
  // Backup / Reset
  importSnapshot: (json: string) => { ok: boolean; error?: string };
  clearPrivateData: () => void;
  resetAll: () => void;
}

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export function searchSiteProducts(q: string, products: Product[]) {
  return searchProducts(q, products);
}

type AdminPatchPayload = Partial<SiteDataSnapshot> & { reset?: boolean };

let pendingAdminPatch: AdminPatchPayload = {};
let patchTimer: ReturnType<typeof setTimeout> | null = null;

async function pushAdminPatch(patch: AdminPatchPayload) {
  if (patchTimer) {
    clearTimeout(patchTimer);
    patchTimer = null;
  }
  const merged = { ...pendingAdminPatch, ...patch };
  pendingAdminPatch = {};

  try {
    useSiteStore.setState({ syncing: true, syncError: null });
    const res = await fetch("/api/admin/site", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(merged),
    });
    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      useSiteStore.setState({
        syncing: false,
        syncError: err.error ?? "Failed to sync changes to server.",
      });
      return;
    }
    useSiteStore.setState({
      syncing: false,
      syncError: null,
      lastSyncedAt: new Date().toISOString(),
    });
  } catch {
    useSiteStore.setState({
      syncing: false,
      syncError: "Network error while saving changes.",
    });
  }
}

function scheduleAdminPatch(patch: AdminPatchPayload, delayMs = 350) {
  pendingAdminPatch = { ...pendingAdminPatch, ...patch };
  if (patchTimer) clearTimeout(patchTimer);
  patchTimer = setTimeout(() => {
    void pushAdminPatch({});
  }, delayMs);
}

export const useSiteStore = create<SiteState>()(
  persist(
    (set, get) => ({
      ...createDefaultSnapshot(),
      users: [],
      loginEvents: [],
      dbConnected: false,
      hydrated: false,
      syncing: false,
      lastSyncedAt: null,
      syncError: null,

      syncFromServer: async () => {
        try {
          const res = await fetch("/api/site", { cache: "no-store" });
          if (!res.ok) return;
          const data = (await res.json()) as Partial<SiteDataSnapshot>;
          set((s) => ({
            products: Array.isArray(data.products) ? data.products : s.products,
            services: Array.isArray(data.services) ? data.services : s.services,
            gallery: Array.isArray(data.gallery) ? data.gallery : s.gallery,
            beforeAfter: data.beforeAfter ?? s.beforeAfter,
            reviews: Array.isArray(data.reviews) ? data.reviews : s.reviews,
            tracking: Array.isArray(data.tracking) ? data.tracking : s.tracking,
            business: data.business ? { ...s.business, ...data.business } : s.business,
            hero: data.hero ? { ...s.hero, ...data.hero } : s.hero,
          }));
        } catch {
          // Offline / initial fallback
        }
      },

      syncAdminFromServer: async () => {
        try {
          const res = await fetch("/api/admin/site", { cache: "no-store" });
          if (res.status === 401) {
            set({ syncError: "Admin session expired. Please sign in again." });
            return "unauthorized";
          }
          if (!res.ok) {
            const err = (await res.json().catch(() => ({}))) as { error?: string };
            set({ syncError: err.error ?? "Unable to load admin data from server." });
            return "error";
          }
          const data = (await res.json()) as Partial<AdminSiteSnapshot>;
          set((s) => ({
            products: Array.isArray(data.products) ? data.products : s.products,
            services: Array.isArray(data.services) ? data.services : s.services,
            gallery: Array.isArray(data.gallery) ? data.gallery : s.gallery,
            beforeAfter: data.beforeAfter ?? s.beforeAfter,
            reviews: Array.isArray(data.reviews) ? data.reviews : s.reviews,
            tracking: Array.isArray(data.tracking) ? data.tracking : s.tracking,
            enquiries: Array.isArray(data.enquiries) ? data.enquiries : s.enquiries,
            messages: Array.isArray(data.messages) ? data.messages : s.messages,
            orders: Array.isArray(data.orders) ? data.orders : s.orders,
            users: Array.isArray(data.users) ? data.users : s.users,
            loginEvents: Array.isArray(data.loginEvents) ? data.loginEvents : s.loginEvents,
            dbConnected: typeof data.dbConnected === "boolean" ? data.dbConnected : s.dbConnected,
            business: data.business ? { ...s.business, ...data.business } : s.business,
            hero: data.hero ? { ...s.hero, ...data.hero } : s.hero,
            lastSyncedAt: new Date().toISOString(),
            syncError: null,
          }));
          return "ok";
        } catch {
          set({ syncError: "Network error syncing with server." });
          return "error";
        }
      },

      addProduct: (input) => {
        const id = `p-${Date.now().toString(36)}`;
        const created: Product = {
          ...input,
          id,
          slug: `${slugify(input.name) || "product"}-${id}`,
          isDemo: true,
        };
        const products = [created, ...get().products];
        set({ products });
        useNotifications.getState().pushToast({
          category: "product",
          title: "New Product Added",
          message: `${created.name} added & users notified.`,
          href: `/products/${created.slug}`,
        });
        void pushAdminPatch({ products }).then(() => useNotifications.getState().syncNotifications());
        return created;
      },
      updateProduct: (id, patch) => {
        const products = get().products.map((p) => (p.id === id ? { ...p, ...patch } : p));
        set({ products });
        useNotifications.getState().pushToast({
          category: "product",
          title: "Product Updated",
          message: "Product catalog changes saved to server.",
        });
        void pushAdminPatch({ products });
      },
      deleteProduct: (id) => {
        const products = get().products.filter((p) => p.id !== id);
        set({ products });
        void pushAdminPatch({ products });
      },

      addService: (srv) => {
        const services = [srv, ...get().services];
        set({ services });
        useNotifications.getState().pushToast({
          category: "service",
          title: "New Service Added",
          message: `${srv.title} added & users notified.`,
          href: `/services/${srv.slug}`,
        });
        void pushAdminPatch({ services }).then(() => useNotifications.getState().syncNotifications());
      },
      updateService: (slug, patch) => {
        const services = get().services.map((item) =>
          item.slug === slug ? { ...item, ...patch } : item,
        );
        set({ services });
        scheduleAdminPatch({ services });
      },
      deleteService: (slug) => {
        const services = get().services.filter((item) => item.slug !== slug);
        set({ services });
        void pushAdminPatch({ services });
      },

      addGalleryItem: (item) => {
        const gallery = [
          { ...item, id: `g-${Date.now().toString(36)}`, isPlaceholder: true as const },
          ...get().gallery,
        ];
        set({ gallery });
        useNotifications.getState().pushToast({
          category: "gallery",
          title: "New Work Added",
          message: `${item.title} added to Our Work & users notified.`,
          href: "/our-work",
        });
        void pushAdminPatch({ gallery }).then(() => useNotifications.getState().syncNotifications());
      },
      updateGalleryItem: (id, patch) => {
        const gallery = get().gallery.map((g) => (g.id === id ? { ...g, ...patch } : g));
        set({ gallery });
        void pushAdminPatch({ gallery });
      },
      deleteGalleryItem: (id) => {
        const gallery = get().gallery.filter((g) => g.id !== id);
        set({ gallery });
        void pushAdminPatch({ gallery });
      },
      setBeforeAfter: (before, after) => {
        const beforeAfter = { before, after };
        set({ beforeAfter });
        void pushAdminPatch({ beforeAfter });
      },

      addReview: (r) => {
        const reviews = [r, ...get().reviews];
        set({ reviews });
        useNotifications.getState().pushToast({
          category: "review",
          title: "New Review Added",
          message: `${r.name} (${r.vehicle}) added & users notified.`,
        });
        void pushAdminPatch({ reviews }).then(() => useNotifications.getState().syncNotifications());
      },
      updateReview: (index, patch) => {
        const reviews = get().reviews.map((r, idx) => (idx === index ? { ...r, ...patch } : r));
        set({ reviews });
        void pushAdminPatch({ reviews });
      },
      deleteReview: (index) => {
        const reviews = get().reviews.filter((_, idx) => idx !== index);
        set({ reviews });
        void pushAdminPatch({ reviews });
      },

      addTracking: (t) => {
        const ref = t.reference.trim().toUpperCase();
        const tracking = [{ ...t, reference: ref }, ...get().tracking.filter((x) => x.reference !== ref)];
        set({ tracking });
        useNotifications.getState().pushToast({
          category: "tracking",
          title: `Tracking Added (${ref})`,
          message: `${t.vehicle} added to repair tracking.`,
        });
        void pushAdminPatch({ tracking }).then(() => useNotifications.getState().syncNotifications());
      },
      updateTracking: (reference, patch) => {
        const tracking = get().tracking.map((t) =>
          t.reference === reference ? { ...t, ...patch } : t,
        );
        set({ tracking });
        useNotifications.getState().pushToast({
          category: "tracking",
          title: `Tracking Updated (${reference})`,
          message: patch.updated ?? "Repair stage updated & customer notified.",
        });
        void pushAdminPatch({ tracking }).then(() => useNotifications.getState().syncNotifications());
      },
      deleteTracking: (reference) => {
        const tracking = get().tracking.filter((t) => t.reference !== reference);
        set({ tracking });
        void pushAdminPatch({ tracking });
      },

      addEnquiry: (values, fileNames, reference) =>
        set((s) => ({
          enquiries: [
            {
              ...values,
              id: `enq-${Date.now().toString(36)}`,
              reference,
              fileNames,
              status: "new",
              createdAt: new Date().toISOString(),
            },
            ...s.enquiries,
          ],
        })),
      updateEnquiryStatus: (id, status) => {
        const enquiries = get().enquiries.map((e) => (e.id === id ? { ...e, status } : e));
        set({ enquiries });
        void pushAdminPatch({ enquiries });
      },
      convertEnquiryToTracking: (id) => {
        const enq = get().enquiries.find((e) => e.id === id);
        if (!enq) return;
        const vehicle = `${enq.brand} ${enq.model} ${enq.year} (${enq.vehicleType === "car" ? "Petrol" : "Diesel"})`;
        const ref = enq.reference.toUpperCase();
        const enquiries = get().enquiries.map((e) =>
          e.id === id ? { ...e, status: "in-tracking" as const } : e,
        );
        const tracking = [
          {
            reference: ref,
            vehicle,
            service: enq.service,
            stage: 0,
            updated: `Created from enquiry (${enq.name})`,
          },
          ...get().tracking.filter((t) => t.reference !== ref),
        ];
        set({ enquiries, tracking });
        void pushAdminPatch({ enquiries, tracking });
      },
      deleteEnquiry: (id) => {
        const enquiries = get().enquiries.filter((e) => e.id !== id);
        set({ enquiries });
        void pushAdminPatch({ enquiries });
      },

      addMessage: (values) =>
        set((s) => ({
          messages: [
            {
              ...values,
              id: `msg-${Date.now().toString(36)}`,
              status: "new",
              createdAt: new Date().toISOString(),
            },
            ...s.messages,
          ],
        })),
      updateMessageStatus: (id, status) => {
        const messages = get().messages.map((m) => (m.id === id ? { ...m, status } : m));
        set({ messages });
        void pushAdminPatch({ messages });
      },
      deleteMessage: (id) => {
        const messages = get().messages.filter((m) => m.id !== id);
        set({ messages });
        void pushAdminPatch({ messages });
      },

      addOrder: (order) =>
        set((s) => ({ orders: [order, ...s.orders] })),
      updateOrderStatus: (id, status) => {
        const orders = get().orders.map((o) => (o.id === id ? { ...o, status } : o));
        set({ orders });
        useNotifications.getState().pushToast({
          category: "order",
          title: "Order Status Updated",
          message: `Order updated to "${status}" & customer notified.`,
        });
        void pushAdminPatch({ orders }).then(() => useNotifications.getState().syncNotifications());
      },
      deleteOrder: (id) => {
        const orders = get().orders.filter((o) => o.id !== id);
        set({ orders });
        void pushAdminPatch({ orders });
      },

      updateBusiness: (patch) => {
        const business = { ...get().business, ...patch };
        set({ business });
        scheduleAdminPatch({ business });
      },
      updateHero: (patch) => {
        const hero = { ...get().hero, ...patch };
        set({ hero });
        scheduleAdminPatch({ hero });
      },

      importSnapshot: (json) => {
        try {
          const parsed = JSON.parse(json) as Partial<SiteDataSnapshot>;
          if (!parsed || typeof parsed !== "object") {
            return { ok: false, error: "Invalid JSON object." };
          }
          const s = get();
          const next: SiteDataSnapshot = {
            products: Array.isArray(parsed.products) ? parsed.products : s.products,
            services: Array.isArray(parsed.services) ? parsed.services : s.services,
            gallery: Array.isArray(parsed.gallery) ? parsed.gallery : s.gallery,
            beforeAfter: parsed.beforeAfter ?? s.beforeAfter,
            reviews: Array.isArray(parsed.reviews) ? parsed.reviews : s.reviews,
            tracking: Array.isArray(parsed.tracking) ? parsed.tracking : s.tracking,
            enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : s.enquiries,
            messages: Array.isArray(parsed.messages) ? parsed.messages : s.messages,
            orders: Array.isArray(parsed.orders) ? parsed.orders : s.orders,
            business: parsed.business ? { ...s.business, ...parsed.business } : s.business,
            hero: parsed.hero ? { ...s.hero, ...parsed.hero } : s.hero,
          };
          set(next);
          void pushAdminPatch(next);
          return { ok: true };
        } catch {
          return { ok: false, error: "Could not parse JSON backup." };
        }
      },

      clearPrivateData: () =>
        set({
          enquiries: [],
          messages: [],
          orders: [],
          users: [],
          loginEvents: [],
        }),

      resetAll: () => {
        set({ ...createDefaultSnapshot() });
        void pushAdminPatch({ reset: true });
      },
    }),
    {
      name: "chr-site-admin",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (s) => ({
        products: s.products,
        services: s.services,
        gallery: s.gallery,
        beforeAfter: s.beforeAfter,
        reviews: s.reviews,
        tracking: s.tracking,
        business: s.business,
        hero: s.hero,
      }),
      onRehydrateStorage: () => () =>
        useSiteStore.setState({
          hydrated: true,
          enquiries: [],
          messages: [],
          orders: [],
          users: [],
          loginEvents: [],
        }),
    },
  ),
);
