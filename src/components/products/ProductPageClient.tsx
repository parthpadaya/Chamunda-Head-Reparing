"use client";

import Link from "next/link";
import { ProductDetail } from "./ProductDetail";
import { ProductCard } from "./ProductCard";
import { RecentlyViewed } from "./RecentlyViewed";
import { CtaBand } from "@/components/home/CtaBand";
import { relatedProducts } from "@/data/products";
import { useSiteStore } from "@/store/site";
import type { Product } from "@/types";

export function ProductPageClient({ slug, fallback }: { slug: string; fallback: Product | null }) {
  const products = useSiteStore((s) => s.products);
  const p = products.find((x) => x.slug === slug) ?? fallback;

  if (!p) {
    return (
      <section className="mx-auto max-w-2xl px-5 py-40 text-center sm:px-8">
        <h1 className="font-display text-4xl font-bold uppercase">Product Not Found</h1>
        <p className="mt-3 text-mute">This item may have been removed or renamed.</p>
        <Link href="/products" className="mt-6 inline-block text-sm font-semibold uppercase tracking-widest text-accent underline">
          Back to Products
        </Link>
      </section>
    );
  }

  const related = relatedProducts(p).filter((r) => products.some((x) => x.id === r.id));
  const finalRelated = related.length > 0 ? related : products.filter((x) => x.id !== p.id).slice(0, 4);

  return (
    <>
      <ProductDetail p={p} />
      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8" aria-labelledby="related">
        <h2 id="related" className="font-display mb-8 text-3xl font-bold uppercase">Related Products</h2>
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {finalRelated.map((r) => <ProductCard key={r.id} p={r} />)}
        </div>
      </section>
      <RecentlyViewed excludeId={p.id} />
      <CtaBand />
    </>
  );
}
