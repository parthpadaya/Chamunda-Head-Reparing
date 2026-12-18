"use client";

import { Component, useEffect, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { useIsDesktop, useReducedMotionPref } from "@/hooks/useMotion";

const Scroll3DCanvas = dynamic(() => import("@/components/animations/Scroll3DCanvas"), { ssr: false });

class WebGLErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

const CHAPTERS = [
  { id: "top", label: "Hero" },
  { id: "about-section", label: "About" },
  { id: "services-section", label: "Services" },
  { id: "categories-section", label: "Categories" },
  { id: "process-section", label: "Process" },
  { id: "products-section", label: "Products" },
  { id: "finder-section", label: "Car Finder" },
  { id: "why-section", label: "Why Us" },
  { id: "reviews-section", label: "Reviews" },
  { id: "enquiry-form", label: "Enquiry Form" },
  { id: "visit-section", label: "Visit" },
];

const R = 42;
const CIRC = 2 * Math.PI * R;

export function Home3DShell({ children }: { children: ReactNode }) {
  const reduced = useReducedMotionPref();
  const desktop = useIsDesktop(768);
  const [pct, setPct] = useState(0);
  const [activeId, setActiveId] = useState("top");

  useEffect(() => {
    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setPct(Math.round(Math.min(100, Math.max(0, (window.scrollY / max) * 100))));

      const mid = window.innerHeight * 0.42;
      let current = CHAPTERS[0].id;
      for (const ch of CHAPTERS) {
        const el = document.getElementById(ch.id);
        if (el && el.getBoundingClientRect().top <= mid) {
          current = ch.id;
        }
      }
      setActiveId(current);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const jumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  };

  const activeChapter = CHAPTERS.find((c) => c.id === activeId) ?? CHAPTERS[0];
  const deg = Math.round(pct * 3.6);
  const dashOffset = CIRC * (1 - pct / 100);

  return (
    <div className="relative">
      {desktop && !reduced && (
        <WebGLErrorBoundary>
          <Scroll3DCanvas />
        </WebGLErrorBoundary>
      )}

      {/* Sleek top circular-angle progress bar */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] bg-transparent" aria-hidden="true">
        <div
          className="h-full bg-gradient-to-r from-accent via-accent2 to-amber-300 shadow-[0_0_10px_#ff6a00] transition-[width] duration-75"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Compact Circular 360° Scroll Dial on md..xl (bottom-left, clear of FloatingActions) */}
      <div className="fixed bottom-4 left-4 z-30 hidden md:flex 2xl:hidden items-center gap-3 rounded-full border border-line bg-ink/85 p-1.5 pr-4 shadow-xl backdrop-blur-md">
        <div className="relative h-12 w-12 shrink-0">
          <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden="true">
            <circle cx="50" cy="50" r={R} fill="none" stroke="rgba(191,197,204,0.16)" strokeWidth="6" />
            <circle
              cx="50"
              cy="50"
              r={R}
              fill="none"
              stroke="#ff6a00"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={CIRC}
              strokeDashoffset={dashOffset}
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center font-display text-[10px] font-bold text-accent">
            {deg}°
          </span>
        </div>
        <div className="text-left">
          <p className="text-[9px] uppercase tracking-[0.25em] text-mute">3D Orbit</p>
          <p className="font-display text-xs font-semibold uppercase tracking-wider text-white">{activeChapter.label}</p>
        </div>
      </div>

      {/* Full Interactive 360° Orbital Section Wheel on 2xl+ */}
      <aside
        aria-label="360-degree circular home navigation"
        className="fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-3 2xl:flex"
      >
        <div className="relative h-36 w-36 rounded-full border border-line bg-ink/80 p-2 shadow-[0_0_40px_rgba(0,0,0,0.65)] backdrop-blur-xl">
          <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden="true">
            <circle cx="50" cy="50" r={R} fill="none" stroke="rgba(191,197,204,0.14)" strokeWidth="3.5" />
            <circle
              cx="50"
              cy="50"
              r={R}
              fill="none"
              stroke="#ff6a00"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={CIRC}
              strokeDashoffset={dashOffset}
            />
          </svg>

          {/* Rotating indicator dot around the 360° wheel */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{ transform: `rotate(${deg}deg)` }}
            aria-hidden="true"
          >
            <span className="absolute left-1/2 top-[11px] h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-accent shadow-[0_0_12px_#ff6a00]" />
          </div>

          {/* Clickable chapter stations placed around the circle */}
          {CHAPTERS.map((ch, idx) => {
            const theta = (idx / CHAPTERS.length) * Math.PI * 2 - Math.PI / 2;
            const cx = 50 + Math.cos(theta) * 42;
            const cy = 50 + Math.sin(theta) * 42;
            const isAct = activeId === ch.id;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => jumpTo(ch.id)}
                title={ch.label}
                aria-label={`Jump to ${ch.label}`}
                style={{ left: `${cx}%`, top: `${cy}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-all ${
                  isAct
                    ? "h-3 w-3 bg-accent ring-4 ring-accent/25"
                    : "h-2 w-2 bg-silver/35 hover:scale-125 hover:bg-accent2"
                }`}
              />
            );
          })}

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-display text-lg font-bold leading-none text-accent">{deg}°</span>
            <span className="mt-1 max-w-[74px] truncate text-[9px] font-semibold uppercase tracking-[0.16em] text-silver">
              {activeChapter.label}
            </span>
          </div>
        </div>
      </aside>

      <div className="relative z-10">{children}</div>
    </div>
  );
}
