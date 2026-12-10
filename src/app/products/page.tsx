import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/common/PageHero";
import { ProductCatalogue } from "@/components/products/ProductCatalogue";
import { RecentlyViewed } from "@/components/products/RecentlyViewed";
import { CtaBand } from "@/components/home/CtaBand";

export const metadata: Metadata = {
  title: "Engine Heads & Automotive Components",
  description: "Browse car and diesel engine heads, valves, valve guides, valve seats and engine components. Demo inventory – enquire for availability.",
};

export default function ProductsPage() {
  return (
    <>
      <PageHero eyebrow="Products" title={["QUALITY ENGINE HEADS &", "AUTOMOTIVE COMPONENTS."]} image="/images/engine-parts.jpg" crumbs={[{ label: "Products" }]} />
      <Suspense fallback={<div className="mx-auto h-96 max-w-7xl animate-pulse px-5 py-12" />}>
        <ProductCatalogue />
      </Suspense>
      <RecentlyViewed />
      <CtaBand title="CAN'T FIND YOUR ENGINE HEAD?" />
    </>
  );
}
