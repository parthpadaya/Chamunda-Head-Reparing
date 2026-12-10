"use client";

import { AnimatePresence } from "framer-motion";
import { Heart } from "lucide-react";
import { PageHero } from "@/components/common/PageHero";
import { Button } from "@/components/common/Button";
import { ProductCard } from "./ProductCard";
import { getProductById } from "@/data/products";
import { useShop } from "@/store/shop";

export function WishlistView() {
  const { wishlist, hydrated } = useShop();
  const items = wishlist.map(getProductById).filter((p): p is NonNullable<typeof p> => Boolean(p));
  return (
    <>
      <PageHero eyebrow="Wishlist" title={["SAVED FOR LATER."]} text="Saved in this browser using LocalStorage (demo)." crumbs={[{ label: "Wishlist" }]} />
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        {!hydrated ? (
          <div className="h-48 animate-pulse rounded-lg bg-card" />
        ) : items.length === 0 ? (
          <div className="glow-border mx-auto max-w-lg rounded-xl bg-card p-12 text-center">
            <Heart className="mx-auto text-accent" size={44} />
            <h2 className="font-display mt-4 text-2xl uppercase">No saved products</h2>
            <p className="mt-2 text-mute">Tap the heart on any product to save it here.</p>
            <div className="mt-6"><Button href="/products">Browse Products</Button></div>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4"><AnimatePresence>{items.map((p) => <ProductCard key={p.id} p={p} />)}</AnimatePresence></div>
        )}
      </section>
    </>
  );
}
