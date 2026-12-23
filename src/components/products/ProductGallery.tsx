"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, ZoomIn } from "lucide-react";

export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const safeImages = images.filter(Boolean);
  const count = safeImages.length;
  const [[rawIdx, dir], setState] = useState<[number, number]>([0, 0]);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const swipeStartX = useRef<number | null>(null);

  const idx = count > 0 ? ((rawIdx % count) + count) % count : 0;

  const go = (n: number) =>
    setState(([i]) => [((n % count) + count) % count, n > i ? 1 : -1]);
  const step = (d: number) =>
    setState(([i]) => [(((i + d) % count) + count) % count, d]);

  if (count === 0) return null;

  return (
    <div>
      <div
        className="glow-border relative aspect-[4/3] cursor-zoom-in touch-pan-y select-none overflow-hidden rounded-xl bg-panel"
        onPointerDown={(e) => {
          swipeStartX.current = e.clientX;
        }}
        onPointerUp={(e) => {
          if (swipeStartX.current === null || count <= 1) return;
          const dx = e.clientX - swipeStartX.current;
          swipeStartX.current = null;
          if (Math.abs(dx) > 40) {
            step(dx < 0 ? 1 : -1);
          }
        }}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
        }}
        onMouseLeave={() => setZoom(null)}
      >
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.div
            key={`${safeImages[idx]}-${idx}`}
            custom={dir}
            initial={dir === 0 ? false : { opacity: 0, x: dir * 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: dir * -60 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <Image
              src={safeImages[idx]}
              alt={`${name} – view ${idx + 1}`}
              fill
              priority={idx === 0}
              sizes="(min-width:1024px) 50vw, 95vw"
              className="object-cover transition-transform duration-200 ease-out"
              style={zoom ? { transform: "scale(2)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
            />
          </motion.div>
        </AnimatePresence>
        <span className="pointer-events-none absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-ink/70 px-3 py-1 text-[10px] uppercase tracking-widest text-silver backdrop-blur">
          <ZoomIn size={13} /> Hover to zoom
        </span>
        {count > 1 && (
          <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-ink/75 px-2.5 py-1 text-[11px] font-semibold text-silver backdrop-blur">
            {idx + 1} / {count}
          </span>
        )}
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-ink/75 text-white backdrop-blur transition hover:bg-accent hover:text-ink"
            >
              <ChevronLeft />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next image"
              className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-ink/75 text-white backdrop-blur transition hover:bg-accent hover:text-ink"
            >
              <ChevronRight />
            </button>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
          {safeImages.map((src, i) => (
            <button
              type="button"
              key={`${src}-${i}`}
              onClick={() => go(i)}
              aria-label={`Show image ${i + 1}`}
              aria-current={i === idx}
              className={`relative aspect-[4/3] w-20 shrink-0 overflow-hidden rounded-md border-2 transition sm:w-24 ${
                i === idx ? "border-accent" : "border-transparent opacity-60 hover:opacity-100"
              }`}
            >
              <Image src={src} alt="" fill sizes="100px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
