import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetail } from "@/components/products/ProductDetail";
import { ProductCard } from "@/components/products/ProductCard";
import { RecentlyViewed } from "@/components/products/RecentlyViewed";
import { CtaBand } from "@/components/home/CtaBand";
import { PRODUCTS, getProduct, relatedProducts } from "@/data/products";

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProduct(slug);
  return p ? { title: p.name, description: `${p.name} – ${p.brand} ${p.model} ${p.engineCode}. Demo inventory; enquire for availability.` } : { title: "Product not found" };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) notFound();
  const related = relatedProducts(p);
  return (
    <>
      <ProductDetail p={p} />
      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8" aria-labelledby="related">
        <h2 id="related" className="font-display mb-8 text-3xl font-bold uppercase">Related Products</h2>
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">{related.map((r) => <ProductCard key={r.id} p={r} />)}</div>
      </section>
      <RecentlyViewed excludeId={p.id} />
      <CtaBand />
    </>
  );
}
