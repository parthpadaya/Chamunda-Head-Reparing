"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export interface CartLine {
  id: string;
  qty: number;
}

interface ShopState {
  cart: CartLine[];
  wishlist: string[];
  hydrated: boolean;
  addToCart: (id: string, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  toggleWishlist: (id: string) => void;
  cartCount: () => number;
}

/** Demo storage – LocalStorage only. Replace with API calls when a backend exists. */
export const useShop = create<ShopState>()(
  persist(
    (set, get) => ({
      cart: [],
      wishlist: [],
      hydrated: false,
      addToCart: (id, qty = 1) =>
        set((s) => {
          const found = s.cart.find((l) => l.id === id);
          return {
            cart: found
              ? s.cart.map((l) => (l.id === id ? { ...l, qty: Math.min(99, l.qty + qty) } : l))
              : [...s.cart, { id, qty }],
          };
        }),
      setQty: (id, qty) =>
        set((s) => ({
          cart: s.cart.map((l) => (l.id === id ? { ...l, qty: Math.max(1, Math.min(99, qty)) } : l)),
        })),
      removeFromCart: (id) => set((s) => ({ cart: s.cart.filter((l) => l.id !== id) })),
      clearCart: () => set({ cart: [] }),
      toggleWishlist: (id) =>
        set((s) => ({
          wishlist: s.wishlist.includes(id) ? s.wishlist.filter((w) => w !== id) : [...s.wishlist, id],
        })),
      cartCount: () => get().cart.reduce((n, l) => n + l.qty, 0),
    }),
    {
      name: "chr-shop-demo",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (s) => ({ cart: s.cart, wishlist: s.wishlist }),
      onRehydrateStorage: () => () => useShop.setState({ hydrated: true }),
    },
  ),
);

interface RecentState {
  ids: string[];
  push: (id: string) => void;
}

/** Recently viewed – session-only. */
export const useRecent = create<RecentState>()(
  persist(
    (set) => ({
      ids: [],
      push: (id) => set((s) => ({ ids: [id, ...s.ids.filter((i) => i !== id)].slice(0, 8) })),
    }),
    { name: "chr-recent-demo", storage: createJSONStorage(() => sessionStorage), skipHydration: true },
  ),
);
