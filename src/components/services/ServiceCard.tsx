"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { Service } from "@/types";

export function ServiceCard({ s, index }: { s: Service; index: number }) {
  return (
    <Link href={`/services/${s.slug}`} className="glow-border group relative flex h-full flex-col overflow-hidden rounded-lg bg-card transition-transform duration-500 hover:-translate-y-2">
      <div className="relative aspect-[16/10] overflow-hidden bg-panel">
        <Image src={s.image} alt={s.title} fill sizes="(min-width:1024px) 25vw, (min-width:640px) 45vw, 95vw" className="object-cover grayscale-[40%] transition duration-700 group-hover:scale-110 group-hover:grayscale-0" />
        <div className="absolute inset-0 bg-gradient-to-t from-card via-card/10 to-transparent" />
        <span className="font-display absolute left-4 top-3 text-5xl font-bold text-white/15">{String(index + 1).padStart(2, "0")}</span>
        <div className="absolute bottom-0 left-0 h-[3px] w-0 bg-accent shadow-[0_0_14px_#ff6a00] transition-all duration-700 group-hover:w-full" />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-xl font-semibold uppercase tracking-wide">{s.title}</h3>
        <p className="mt-3 flex-1 text-sm leading-relaxed text-mute">{s.short}</p>
        <span className="mt-5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          Learn More <ArrowUpRight size={15} className="transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}
