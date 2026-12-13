import type { Metadata } from "next";
import { ProductPageClient } from "@/components/products/ProductPageClient";
import { PRODUCTS, getProduct } from "@/data/products";

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProduct(slug);
  return p
    ? { title: p.name, description: `${p.name} – ${p.brand} ${p.model} ${p.engineCode}. Demo inventory; enquire for availability.` }
    : { title: "Product Details" };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProduct(slug) ?? null;
  return <ProductPageClient slug={slug} fallback={p} />;
}
