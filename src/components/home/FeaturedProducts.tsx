"use client";

import { useSiteStore } from "@/store/site";
import { ProductCard } from "@/components/products/ProductCard";
import { SectionTitle } from "@/components/common/SectionTitle";
import { Button } from "@/components/common/Button";

export function FeaturedProducts() {
  const products = useSiteStore((s) => s.products);
  const items = products.filter((p) => p.type === "head").slice(0, 4);
  return (
    <section className="relative py-24" aria-labelledby="featured">
      <div className="mx-auto max-w-7xl px-5 sm:px-8" id="featured">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionTitle eyebrow="Engine Head Sales" title={["QUALITY ENGINE HEADS &", "AUTOMOTIVE COMPONENTS."]} text="Sample demo inventory – the shop will add its real products. Compatibility, stock and price are not confirmed until you enquire." />
          <Button href="/products" variant="secondary">Shop All</Button>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {items.map((p) => <ProductCard key={p.id} p={p} showEngineCode={false} />)}
        </div>
      </div>
    </section>
  );
}
