"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ImageReveal, Reveal } from "@/components/common/Reveal";

const panels = [
  { href: "/car-engine-heads", tag: "Category 01", title: "Car Engine Heads", text: "Repair services, reconditioned heads and car engine head products.", image: "/images/car-head.jpg", from: "left" as const },
  { href: "/diesel-engine-heads", tag: "Category 02", title: "Diesel Engine Heads", text: "Diesel head restoration, reconditioned heads and diesel engine head products.", image: "/images/diesel-head.jpg", from: "right" as const },
];

export function CategorySplit() {
  return (
    <section className="relative" aria-label="Engine head categories">
      <div className="grid lg:grid-cols-2">
        {panels.map((p) => (
          <Link key={p.href} href={p.href} className="group relative block min-h-[300px] overflow-hidden bg-panel sm:min-h-[420px] lg:min-h-[620px]">
            <ImageReveal from={p.from} className="absolute inset-0">
              <Image src={p.image} alt={p.title} fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover transition-transform duration-[1200ms] group-hover:scale-110" />
            </ImageReveal>
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-ink/20 transition-opacity group-hover:from-ink/90" />
            <div className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-accent transition-transform duration-700 group-hover:scale-x-100" />
            <div className="absolute inset-0 flex flex-col justify-end p-6 sm:p-12">
              <Reveal>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.3em] text-accent sm:mb-3 sm:text-xs sm:tracking-[0.35em]">{p.tag}</p>
                <h3 className="font-display text-3xl font-bold uppercase sm:text-6xl">{p.title}</h3>
                <p className="mt-2 max-w-md text-sm text-silver sm:mt-3 sm:text-base">{p.text}</p>
                <span className="mt-4 inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-white sm:mt-6 sm:text-sm">
                  Explore <ArrowRight className="text-accent transition-transform duration-300 group-hover:translate-x-2" />
                </span>
              </Reveal>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
