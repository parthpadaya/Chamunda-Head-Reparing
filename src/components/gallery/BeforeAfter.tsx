"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useSiteStore } from "@/store/site";

export function BeforeAfter({ before, after }: { before: string; after: string }) {
  const stored = useSiteStore((s) => s.beforeAfter);
  const beforeImg = stored.before || before;
  const afterImg = stored.after || after;
  const [pos, setPos] = useState(50);
  const box = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const update = (clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r || r.width === 0) return;
    setPos(Math.max(0, Math.min(100, ((clientX - r.left) / r.width) * 100)));
  };

  const stop = () => {
    dragging.current = false;
  };

  return (
    <div className="space-y-4">
      <div
        ref={box}
        className="glow-border relative aspect-[16/10] w-full cursor-ew-resize touch-pan-y select-none overflow-hidden rounded-xl bg-panel"
        onPointerDown={(e) => {
          dragging.current = true;
          try {
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          } catch { /* ignore */ }
          update(e.clientX);
        }}
        onPointerMove={(e) => {
          if (dragging.current) update(e.clientX);
        }}
        onPointerUp={stop}
        onPointerCancel={stop}
        onLostPointerCapture={stop}
      >
        <Image
          src={afterImg}
          alt="After – reconditioned engine head (sample)"
          fill
          priority
          sizes="(min-width:1024px) 70vw, 95vw"
          className="pointer-events-none object-cover"
        />
        <div className="pointer-events-none absolute inset-0" style={{ clipPath: `inset(0% ${100 - pos}% 0% 0%)` }}>
          <Image
            src={beforeImg}
            alt="Before – damaged engine head (sample)"
            fill
            priority
            sizes="(min-width:1024px) 70vw, 95vw"
            className="pointer-events-none object-cover"
          />
        </div>
        <span className="pointer-events-none absolute left-4 top-4 rounded-sm bg-ink/85 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-white">
          Before
        </span>
        <span className="pointer-events-none absolute right-4 top-4 rounded-sm bg-accent px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-ink">
          After
        </span>
        <div className="pointer-events-none absolute inset-y-0 w-[2px] bg-accent shadow-[0_0_14px_#ff6a00]" style={{ left: `${pos}%` }}>
          <span className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-accent bg-ink text-accent shadow-lg">
            ⇆
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPos(100)}
            className={`rounded-sm border px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition ${
              pos >= 90 ? "border-accent bg-accent text-ink" : "border-line bg-card text-silver hover:border-accent"
            }`}
          >
            Before
          </button>
          <button
            type="button"
            onClick={() => setPos(50)}
            className={`rounded-sm border px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition ${
              pos > 10 && pos < 90 ? "border-accent bg-accent text-ink" : "border-line bg-card text-silver hover:border-accent"
            }`}
          >
            50 / 50 Split
          </button>
          <button
            type="button"
            onClick={() => setPos(0)}
            className={`rounded-sm border px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition ${
              pos <= 10 ? "border-accent bg-accent text-ink" : "border-line bg-card text-silver hover:border-accent"
            }`}
          >
            After
          </button>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(pos)}
            onChange={(e) => setPos(Number(e.target.value))}
            aria-label="Before and after comparison slider"
            className="w-40 accent-[#ff6a00] sm:w-52"
          />
          <span className="text-[10px] uppercase tracking-[0.25em] text-mute">Sample comparison</span>
        </div>
      </div>
    </div>
  );
}
