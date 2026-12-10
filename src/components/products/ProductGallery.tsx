"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, ZoomIn } from "lucide-react";

export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [[idx, dir], setState] = useState<[number, number]>([0, 0]);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);

  const go = (n: number) => setState(([i]) => [(n + images.length) % images.length, n > i ? 1 : -1]);
  const step = (d: number) => setState(([i]) => [(i + d + images.length) % images.length, d]);

  return (
    <div>
      <div
        className="glow-border relative aspect-[4/3] cursor-zoom-in overflow-hidden rounded-xl bg-panel"
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
        }}
        onMouseLeave={() => setZoom(null)}
      >
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.div
            key={idx}
            custom={dir}
            initial={{ opacity: 0, x: dir * 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: dir * -60 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <Image
              src={images[idx]}
              alt={`${name} – view ${idx + 1}`}
              fill
              priority={idx === 0}
              sizes="(min-width:1024px) 50vw, 95vw"
              className="object-cover transition-transform duration-200 ease-out"
              style={zoom ? { transform: "scale(2)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
            />
          </motion.div>
        </AnimatePresence>
        <span className="pointer-events-none absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-ink/70 px-3 py-1 text-[10px] uppercase tracking-widest text-silver backdrop-blur"><ZoomIn size={13} /> Hover to zoom</span>
        {images.length > 1 && (
          <>
            <button onClick={() => step(-1)} aria-label="Previous image" className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-ink/70 backdrop-blur transition hover:bg-accent hover:text-ink"><ChevronLeft /></button>
            <button onClick={() => step(1)} aria-label="Next image" className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-ink/70 backdrop-blur transition hover:bg-accent hover:text-ink"><ChevronRight /></button>
          </>
        )}
      </div>
      <div className="mt-4 grid grid-cols-4 gap-3">
        {images.map((src, i) => (
          <button key={src + i} onClick={() => go(i)} aria-label={`Show image ${i + 1}`} aria-current={i === idx} className={`relative aspect-[4/3] overflow-hidden rounded-md border-2 transition ${i === idx ? "border-accent" : "border-transparent opacity-60 hover:opacity-100"}`}>
            <Image src={src} alt="" fill sizes="12vw" className="object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}
