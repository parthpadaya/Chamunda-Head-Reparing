"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, Maximize2, Minimize2, X } from "lucide-react";
import { GALLERY_CATEGORIES } from "@/data/gallery";
import { useSiteStore } from "@/store/site";
import { getGalleryImages } from "@/types";
import { ImageSlider } from "@/components/common/ImageSlider";

export function GalleryGrid() {
  const gallery = useSiteStore((s) => s.gallery);
  const [cat, setCat] = useState<string>("All");
  const [open, setOpen] = useState<number | null>(null);
  const [subIdx, setSubIdx] = useState(0);
  const [full, setFull] = useState(false);
  const swipeStartX = useRef<number | null>(null);

  const items = cat === "All" ? gallery : gallery.filter((g) => g.category === cat);
  const cur = open !== null && open < items.length ? items[open] : null;
  const curImages = cur ? getGalleryImages(cur) : [];
  const activeSubIdx = curImages.length > 0 ? subIdx % curImages.length : 0;

  const openItem = (cardIdx: number, slideIdx = 0) => {
    setOpen(cardIdx);
    setSubIdx(slideIdx);
  };

  const step = useCallback(
    (d: number) => {
      if (open === null || items.length === 0) return;
      const item = items[open];
      const imgs = item ? getGalleryImages(item) : [];
      if (imgs.length > 1) {
        const nextSub = subIdx + d;
        if (nextSub >= 0 && nextSub < imgs.length) {
          setSubIdx(nextSub);
          return;
        }
      }
      const nextCard = (open + d + items.length) % items.length;
      const nextImgs = getGalleryImages(items[nextCard]);
      setOpen(nextCard);
      setSubIdx(d < 0 ? Math.max(0, nextImgs.length - 1) : 0);
    },
    [open, subIdx, items],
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
        {items.map((g, i) => {
          const cardImages = getGalleryImages(g);
          return (
            <div
              key={g.id}
              className="glow-border group flex flex-col overflow-hidden rounded-lg bg-card text-left"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-panel">
                <ImageSlider
                  images={cardImages}
                  alt={g.title}
                  sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 95vw"
                  imageClassName="object-cover transition-transform duration-700 group-hover:scale-105"
                  onImageClick={(slideIdx) => openItem(i, slideIdx)}
                />
                <button
                  type="button"
                  onClick={() => openItem(i, 0)}
                  aria-label={`Open ${g.title}`}
                  className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-ink/75 text-white opacity-90 backdrop-blur transition hover:bg-accent hover:text-ink sm:opacity-0 sm:group-hover:opacity-100"
                >
                  <Expand size={17} />
                </button>
              </div>
              <button
                type="button"
                onClick={() => openItem(i, 0)}
                className="flex flex-1 flex-col justify-center p-4 text-left transition hover:bg-white/[0.02]"
              >
                <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-accent">
                  {g.category} {cardImages.length > 1 ? `· ${cardImages.length} Slides` : ""}
                </p>
                <p className="font-display mt-0.5 text-lg uppercase text-white">{g.title}</p>
              </button>
            </div>
          );
        })}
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
                <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-accent">
                  {cur.category}
                </p>
                <p className="font-display text-lg uppercase tracking-wider">
                  {cur.title}{" "}
                  <span className="text-mute">
                    · Card {(open ?? 0) + 1}/{items.length}
                    {curImages.length > 1 ? ` · Slide ${activeSubIdx + 1}/${curImages.length}` : ""}
                  </span>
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
            <div
              className="relative min-h-0 flex-1 touch-pan-y select-none"
              onClick={(e) => e.stopPropagation()}
              onPointerDown={(e) => {
                swipeStartX.current = e.clientX;
              }}
              onPointerUp={(e) => {
                if (swipeStartX.current === null) return;
                const dx = e.clientX - swipeStartX.current;
                swipeStartX.current = null;
                if (Math.abs(dx) > 40) {
                  step(dx < 0 ? 1 : -1);
                }
              }}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${cur.id}-${activeSubIdx}`}
                  initial={{ opacity: 0, x: 24, scale: 0.98 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -24 }}
                  transition={{ duration: 0.25 }}
                  className="relative h-full w-full"
                >
                  <Image
                    src={curImages[activeSubIdx] ?? cur.image}
                    alt={`${cur.title} (${activeSubIdx + 1})`}
                    fill
                    sizes="100vw"
                    className="object-contain"
                  />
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
            {curImages.length > 1 && (
              <div
                className="flex justify-center gap-2 overflow-x-auto pt-3"
                onClick={(e) => e.stopPropagation()}
              >
                {curImages.map((src, sIdx) => (
                  <button
                    key={`${src}-lb-${sIdx}`}
                    type="button"
                    onClick={() => setSubIdx(sIdx)}
                    aria-label={`View slide ${sIdx + 1}`}
                    className={`relative h-14 w-18 shrink-0 overflow-hidden rounded border-2 transition ${
                      sIdx === activeSubIdx ? "border-accent" : "border-transparent opacity-60 hover:opacity-100"
                    }`}
                  >
                    <Image src={src} alt="" fill sizes="80px" className="object-cover" />
                  </button>
                ))}
              </div>
            )}
            <p className="pt-3 text-center text-[11px] uppercase tracking-[0.3em] text-mute">
              Chamunda Head Reparing · Workshop Showcase
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
