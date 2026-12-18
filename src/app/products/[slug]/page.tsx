import type { Metadata } from "next";
import { ProductPageClient } from "@/components/products/ProductPageClient";
import { PRODUCTS, getProduct } from "@/data/products";
import { getPublicSiteData } from "@/lib/server-store";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const site = await getPublicSiteData();
  const p = site.products.find((x) => x.slug === slug) ?? getProduct(slug);
  return p
    ? { title: p.name, description: `${p.name} – ${p.brand} ${p.model} ${p.engineCode}. Demo inventory; enquire for availability.` }
    : { title: "Product Details" };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const site = await getPublicSiteData();
  const p = site.products.find((x) => x.slug === slug) ?? getProduct(slug) ?? null;
  return <ProductPageClient slug={slug} fallback={p} />;
}
