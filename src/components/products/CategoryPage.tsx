"use client";

import Image from "next/image";
import { PageHero } from "@/components/common/PageHero";
import { Button } from "@/components/common/Button";
import { ImageReveal, Reveal } from "@/components/common/Reveal";
import { SectionTitle } from "@/components/common/SectionTitle";
import { ProductCard } from "./ProductCard";
import { CtaBand } from "@/components/home/CtaBand";
import { ServiceCard } from "@/components/services/ServiceCard";
import { useSiteStore } from "@/store/site";

interface Props {
  kind: "car" | "diesel";
  title: string[];
  text: string;
  image: string;
  label: string;
  blurb: string;
  serviceSlugs: string[];
}

export function CategoryPage({ kind, title, text, image, label, blurb, serviceSlugs }: Props) {
  const allProducts = useSiteStore((s) => s.products);
  const allServices = useSiteStore((s) => s.services);
  const products = allProducts.filter((p) => p.category === kind);
  const recon = products.filter((p) => p.condition === "Reconditioned");
  const services = allServices.filter((s) => serviceSlugs.includes(s.slug));
  const q = kind === "car" ? "car" : "diesel";

  return (
    <>
      <PageHero eyebrow={label} title={title} text={text} image={image} crumbs={[{ label }]} />
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-2">
        <ImageReveal className="glow-border relative aspect-[4/3] overflow-hidden rounded-lg">
          <Image src={image} alt={label} fill sizes="(min-width:1024px) 50vw, 95vw" className="object-cover" />
        </ImageReveal>
        <Reveal>
          <SectionTitle eyebrow="Overview" title={[label.toUpperCase()]} />
          <p className="mt-6 text-lg leading-relaxed text-silver">{blurb}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href={`/repair-enquiry?type=${q}`}>Repair Enquiry</Button>
            <Button href={`/products?category=${q}`} variant="secondary">Browse Products</Button>
          </div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
        <SectionTitle eyebrow="Repair Services" title={["RELEVANT REPAIR SERVICES."]} />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => <ServiceCard key={s.slug} s={s} index={i} />)}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <SectionTitle eyebrow="Reconditioned Products" title={["RECONDITIONED", "& AVAILABLE HEADS."]} text="Sample demo inventory – not real stock. Enquire to check what the shop currently has." />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {(recon.length ? recon : products).slice(0, 4).map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
        <div className="mt-10 text-center"><Button href={`/products?category=${q}`} variant="secondary">View All {label}</Button></div>
      </section>
      <CtaBand />
    </>
  );
}
