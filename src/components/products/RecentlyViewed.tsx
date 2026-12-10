"use client";

import { useRecent } from "@/store/shop";
import { getProductById } from "@/data/products";
import { ProductCard } from "./ProductCard";
import { AnimatePresence } from "framer-motion";

export function RecentlyViewed({ excludeId, showEngineCode = true }: { excludeId?: string; showEngineCode?: boolean }) {
  const ids = useRecent((s) => s.ids);
  const items = ids.filter((i) => i !== excludeId).map(getProductById).filter((p): p is NonNullable<typeof p> => Boolean(p)).slice(0, 4);
  if (items.length === 0) return null;
  return (
    <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8" aria-labelledby="recent">
      <h2 id="recent" className="font-display mb-8 text-3xl font-bold uppercase">Recently Viewed</h2>
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <AnimatePresence>{items.map((p) => <ProductCard key={p.id} p={p} showEngineCode={showEngineCode} />)}</AnimatePresence>
      </div>
    </section>
  );
}
