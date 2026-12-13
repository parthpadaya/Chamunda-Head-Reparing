"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, Maximize2, Minimize2, X } from "lucide-react";
import { GALLERY_CATEGORIES } from "@/data/gallery";
import { useSiteStore } from "@/store/site";

export function GalleryGrid() {
  const gallery = useSiteStore((s) => s.gallery);
  const [cat, setCat] = useState<string>("All");
  const [open, setOpen] = useState<number | null>(null);
  const [full, setFull] = useState(false);
  const items = cat === "All" ? gallery : gallery.filter((g) => g.category === cat);

  const step = useCallback(
    (d: number) => setOpen((i) => (i === null || items.length === 0 ? null : (i + d + items.length) % items.length)),
    [items.length],
  );

  useEffect(() => {
    if (open === null) return;
    document.documentElement.classList.add("lenis-stopped");
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
      document.documentElement.classList.remove("lenis-stopped");
    };
  }, [open, step]);

  const toggleFull = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setFull(true);
      } else {
        await document.exitFullscreen();
        setFull(false);
      }
    } catch { /* fullscreen unsupported */ }
  };

  const cur = open !== null && open < items.length ? items[open] : null;

  return (
    <div>
      <div className="mb-8 flex flex-wrap gap-2" role="tablist" aria-label="Gallery categories">
        {GALLERY_CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            role="tab"
            aria-selected={cat === c}
            onClick={() => {
              setCat(c);
              setOpen(null);
            }}
            className={`rounded-full border px-5 py-2 text-xs font-semibold uppercase tracking-[0.15em] transition ${
              cat === c ? "border-accent bg-accent text-ink" : "border-line bg-card text-silver hover:border-accent"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((g, i) => (
          <motion.button
            type="button"
            key={g.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: Math.min(i * 0.04, 0.25) }}
            onClick={() => setOpen(i)}
            aria-label={`Open ${g.title}`}
            className="glow-border group relative block w-full overflow-hidden rounded-lg bg-panel text-left"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-panel">
              <Image
                src={g.image}
                alt={g.title}
                fill
                sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 95vw"
                className="object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/20 to-transparent opacity-85 transition group-hover:opacity-100" />
              <Expand className="absolute right-3 top-3 text-white opacity-0 transition group-hover:opacity-100" size={20} />
              <div className="absolute inset-x-0 bottom-0 p-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-accent">{g.category}</p>
                <p className="font-display text-lg uppercase text-white">{g.title}</p>
              </div>
            </div>
          </motion.button>
        ))}
      </div>

      <AnimatePresence>
        {cur && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] flex flex-col bg-black/95 p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={cur.title}
            onClick={() => setOpen(null)}
          >
            <div className="flex items-center justify-between gap-4 pb-3 text-white" onClick={(e) => e.stopPropagation()}>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-accent">{cur.category}</p>
                <p className="font-display text-lg uppercase tracking-wider">
                  {cur.title} <span className="text-mute">· {(open ?? 0) + 1}/{items.length}</span>
                </p>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={toggleFull} aria-label="Toggle full screen" className="rounded-full p-2 hover:text-accent">
                  {full ? <Minimize2 /> : <Maximize2 />}
                </button>
                <button type="button" onClick={() => setOpen(null)} aria-label="Close" className="rounded-full p-2 hover:text-accent">
                  <X />
                </button>
              </div>
            </div>
            <div className="relative min-h-0 flex-1" onClick={(e) => e.stopPropagation()}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={cur.id}
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="relative h-full w-full"
                >
                  <Image src={cur.image} alt={cur.title} fill sizes="100vw" className="object-contain" />
                </motion.div>
              </AnimatePresence>
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous image"
                className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-ink/85 p-3 text-white transition hover:bg-accent hover:text-ink"
              >
                <ChevronLeft />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next image"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-ink/85 p-3 text-white transition hover:bg-accent hover:text-ink"
              >
                <ChevronRight />
              </button>
            </div>
            <p className="pt-3 text-center text-[11px] uppercase tracking-[0.3em] text-mute">
              Sample placeholder image – not an actual shop photograph
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
