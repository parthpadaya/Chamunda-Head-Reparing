"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Images } from "lucide-react";

interface ImageSliderProps {
  images: string[];
  alt: string;
  sizes?: string;
  imageClassName?: string;
  priority?: boolean;
  autoPlay?: boolean;
  intervalMs?: number;
  showCounter?: boolean;
  showDots?: boolean;
  showArrows?: boolean;
  onImageClick?: (index: number) => void;
}

export function ImageSlider({
  images,
  alt,
  sizes = "(min-width:1024px) 33vw, 95vw",
  imageClassName = "object-cover",
  priority = false,
  autoPlay = true,
  intervalMs = 4200,
  showCounter = true,
  showDots = true,
  showArrows = true,
  onImageClick,
}: ImageSliderProps) {
  const safeImages = images.filter(Boolean);
  const count = safeImages.length;

  const [[rawIdx, dir], setSlide] = useState<[number, number]>([0, 0]);
  const [paused, setPaused] = useState(false);
  const pointerStartX = useRef<number | null>(null);
  const didSwipe = useRef(false);

  const idx = count > 0 ? ((rawIdx % count) + count) % count : 0;

  const step = useCallback(
    (delta: number) => {
      if (count <= 1) return;
      setSlide(([cur]) => [(((cur + delta) % count) + count) % count, delta]);
    },
    [count],
  );

  const goTo = useCallback(
    (target: number) => {
      if (count <= 1) return;
      setSlide(([cur]) => {
        const clamped = ((target % count) + count) % count;
        return [clamped, clamped >= cur ? 1 : -1];
      });
    },
    [count],
  );

  useEffect(() => {
    if (!autoPlay || paused || count <= 1) return;
    const timer = setInterval(() => {
      setSlide(([cur]) => [(cur + 1) % count, 1]);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [autoPlay, paused, count, intervalMs]);

  if (count === 0) return null;

  return (
    <div
      className="relative h-full w-full touch-pan-y select-none overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onPointerDown={(e) => {
        pointerStartX.current = e.clientX;
        didSwipe.current = false;
      }}
      onPointerUp={(e) => {
        if (pointerStartX.current === null || count <= 1) return;
        const dx = e.clientX - pointerStartX.current;
        pointerStartX.current = null;
        if (Math.abs(dx) > 36) {
          didSwipe.current = true;
          step(dx < 0 ? 1 : -1);
        }
      }}
      onClick={(e) => {
        if (didSwipe.current) {
          e.preventDefault();
          e.stopPropagation();
          didSwipe.current = false;
          return;
        }
        onImageClick?.(idx);
      }}
    >
      <AnimatePresence initial={false} custom={dir} mode="popLayout">
        <motion.div
          key={`${safeImages[idx]}-${idx}`}
          custom={dir}
          initial={dir === 0 ? false : { x: dir > 0 ? "100%" : "-100%", opacity: 0.4 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: dir > 0 ? "-100%" : "100%", opacity: 0.4 }}
          transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          <Image
            src={safeImages[idx]}
            alt={count > 1 ? `${alt} (${idx + 1} of ${count})` : alt}
            fill
            priority={priority && idx === 0}
            sizes={sizes}
            className={imageClassName}
          />
        </motion.div>
      </AnimatePresence>

      {count > 1 && showCounter && (
        <span className="pointer-events-none absolute right-2.5 bottom-2.5 z-20 inline-flex items-center gap-1 rounded-full border border-line bg-ink/85 px-2 py-0.5 text-[10px] font-semibold text-silver backdrop-blur">
          <Images size={10} className="text-accent" />
          {idx + 1}/{count}
        </span>
      )}

      {count > 1 && showArrows && (
        <>
          <button
            type="button"
            aria-label="Previous slide"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              step(-1);
            }}
            className="absolute left-2 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-ink/75 text-white backdrop-blur transition hover:border-accent hover:bg-accent hover:text-ink sm:opacity-0 sm:group-hover:opacity-100"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            aria-label="Next slide"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              step(1);
            }}
            className="absolute right-2 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-ink/75 text-white backdrop-blur transition hover:border-accent hover:bg-accent hover:text-ink sm:opacity-0 sm:group-hover:opacity-100"
          >
            <ChevronRight size={16} />
          </button>
        </>
      )}

      {count > 1 && showDots && (
        <div
          className="absolute bottom-2.5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-ink/70 px-2 py-1 backdrop-blur"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
        >
          {safeImages.map((src, i) => (
            <button
              key={`${src}-dot-${i}`}
              type="button"
              aria-label={`View slide ${i + 1}`}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                goTo(i);
              }}
              className={`h-1.5 rounded-full transition-all ${
                i === idx ? "w-4 bg-accent" : "w-1.5 bg-silver/45 hover:bg-white"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
