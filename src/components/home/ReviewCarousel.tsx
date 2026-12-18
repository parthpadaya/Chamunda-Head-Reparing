"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Star, Quote } from "lucide-react";
import { useSiteStore } from "@/store/site";
import { SectionTitle } from "@/components/common/SectionTitle";

export function ReviewCarousel() {
  const reviews = useSiteStore((s) => s.reviews);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const total = Math.max(1, reviews.length);
  const go = (d: number) => setI((v) => (v + d + total) % total);

  useEffect(() => {
    if (paused || reviews.length <= 1 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((v) => (v + 1) % reviews.length), 5500);
    return () => clearInterval(t);
  }, [paused, reviews.length]);

  const safeIdx = reviews.length ? i % reviews.length : 0;
  const r = reviews[safeIdx];
  if (!r) return null;
  return (
    <section className="relative py-24" aria-labelledby="reviews" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="mx-auto max-w-4xl px-5 text-center sm:px-8" id="reviews">
        <SectionTitle align="center" eyebrow="Customer Reviews" title={["WHAT CUSTOMERS SAY."]} />
        <p className="mx-auto mt-4 inline-block rounded-full border border-accent/40 bg-accent/10 px-4 py-1.5 text-xs uppercase tracking-widest text-accent2">Placeholders · genuine reviews will be added later</p>
        <div className="glow-border relative mt-10 min-h-[260px] overflow-hidden rounded-xl bg-card p-8 sm:p-12">
          <Quote className="absolute left-6 top-6 text-accent/20" size={64} />
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={safeIdx} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.45 }} className="relative">
              <div className="mb-5 flex justify-center gap-1" aria-label={`${r.rating} out of 5 stars (placeholder)`}>
                {Array.from({ length: 5 }).map((_, s) => <Star key={s} size={18} className={s < r.rating ? "fill-accent text-accent" : "text-mute"} />)}
              </div>
              <p className="text-lg leading-relaxed text-silver sm:text-xl">“{r.text}”</p>
              <p className="font-display mt-6 text-lg font-semibold uppercase tracking-wider">{r.name}</p>
              <p className="text-sm text-mute">{r.vehicle}</p>
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="mt-6 flex items-center justify-center gap-4">
          <button onClick={() => go(-1)} aria-label="Previous review" className="flex h-11 w-11 items-center justify-center rounded-full border border-line transition hover:border-accent hover:text-accent"><ChevronLeft /></button>
          <div className="flex gap-2">
            {reviews.map((_, d) => <button key={d} onClick={() => setI(d)} aria-label={`Review ${d + 1}`} className={`h-1.5 rounded-full transition-all ${d === safeIdx ? "w-8 bg-accent" : "w-3 bg-white/20"}`} />)}
          </div>
          <button onClick={() => go(1)} aria-label="Next review" className="flex h-11 w-11 items-center justify-center rounded-full border border-line transition hover:border-accent hover:text-accent"><ChevronRight /></button>
        </div>
      </div>
    </section>
  );
}
