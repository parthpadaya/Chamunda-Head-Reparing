"use client";

import { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { gsap } from "gsap";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Award, MapPin, MessageCircle } from "lucide-react";
import { Button } from "@/components/common/Button";
import { Particles } from "@/components/animations/BackgroundFX";
import { useReducedMotionPref, useIsDesktop } from "@/hooks/useMotion";
import { WA_MESSAGES } from "@/data/business";
import { buildWaUrl, useSiteStore } from "@/store/site";

const TechScene = dynamic(() => import("./TechScene"), { ssr: false });

const labels = [
  { t: "GASKET FACE", c: "top-[14%] left-[2%] sm:left-[6%]", d: 0 },
  { t: "VALVE SEATS", c: "top-[44%] right-[0%] sm:right-[2%]", d: 1.2 },
  { t: "COMBUSTION CHAMBERS", c: "bottom-[10%] left-[4%] sm:left-[12%]", d: 2.2 },
];

export function Hero({ showScene = true }: { showScene?: boolean }) {
  const root = useRef<HTMLElement>(null);
  const reduced = useReducedMotionPref();
  const desktop = useIsDesktop(768);
  const hero = useSiteStore((s) => s.hero);
  const phone = useSiteStore((s) => s.business.phone);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18 });
  const sy = useSpring(my, { stiffness: 60, damping: 18 });
  const rotY = useTransform(sx, [-1, 1], [-14, 14]);
  const rotX = useTransform(sy, [-1, 1], [10, -10]);
  const bgX = useTransform(sx, [-1, 1], [18, -18]);
  const bgY = useTransform(sy, [-1, 1], [12, -12]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const isMobile = window.innerWidth < 768;
    const ctx = gsap.context(() => {
      if (reduced || isMobile) {
        gsap.set(".h-line, .h-fade, .h-img, .h-label", { opacity: 1, y: 0, x: 0, rotateY: 0, scale: 1 });
        return;
      }
      const tl = gsap.timeline({ delay: 0.05, defaults: { ease: "power3.out" } });
      tl.fromTo(".h-img", { opacity: 0.15, x: 40, scale: 0.95 }, { opacity: 1, x: 0, scale: 1, duration: 0.9, clearProps: "transform" }, 0)
        .fromTo(".h-line", { yPercent: 100 }, { yPercent: 0, duration: 0.8, stagger: 0.09 }, 0.04)
        .fromTo(".h-fade", { opacity: 0.1, y: 14 }, { opacity: 1, y: 0, duration: 0.65, stagger: 0.07 }, 0.15)
        .fromTo(".h-label", { opacity: 0.1, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.5, stagger: 0.1 }, 0.35);
    }, el);
    return () => ctx.revert();
  }, [reduced]);

  const onMove = (e: React.MouseEvent) => {
    if (reduced) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
    my.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };

  return (
    <section ref={root} onMouseMove={onMove} className="relative flex min-h-[100svh] items-center overflow-hidden pb-16 pt-24 sm:pb-24 sm:pt-32" aria-label="Chamunda Head Reparing hero">
      <div
        className={`absolute inset-0 ${
          showScene
            ? "bg-[radial-gradient(ellipse_at_70%_45%,rgba(255,106,0,0.16),transparent_55%),linear-gradient(180deg,#08090B,#0b0d10)]"
            : "bg-[radial-gradient(ellipse_at_70%_45%,rgba(255,106,0,0.16),transparent_60%)]"
        }`}
        aria-hidden="true"
      />
      <motion.div style={{ x: bgX, y: bgY }} className="grid-lines absolute -inset-10 opacity-80 [mask-image:radial-gradient(ellipse_at_60%_50%,black_20%,transparent_75%)]" aria-hidden="true" />
      <div className="streak top-[22%]" aria-hidden="true" />
      <div className="streak top-[68%]" style={{ animationDelay: "3.5s", animationDuration: "9s" }} aria-hidden="true" />
      <Particles count={45} />
      {showScene && desktop && !reduced && (
        <div className="absolute inset-0 opacity-60" aria-hidden="true">
          <TechScene />
        </div>
      )}

      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-8 px-5 sm:px-8 lg:grid-cols-[1.05fr_1fr]">
        <div>
          <div className="h-fade mb-4 flex flex-wrap items-center gap-2 sm:mb-5 sm:gap-3">
            <p className="flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.24em] text-accent sm:gap-3 sm:text-xs sm:tracking-[0.35em]">
              <span className="h-px w-6 bg-accent sm:w-8" />
              {hero.eyebrow}
            </p>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/60 bg-accent/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-accent2 shadow-[0_0_24px_-6px_rgba(255,106,0,0.65)] sm:px-3.5 sm:text-[11px] sm:tracking-[0.2em]">
              <Award size={12} className="text-accent" /> 25+ Years Experience
            </span>
          </div>
          <h1 className="font-display text-[2.25rem] font-bold uppercase leading-[0.98] sm:text-5xl xl:text-[4.25rem]">
            {[[hero.line1, "metal-text"], [hero.line2, "metal-text"], [hero.line3, "accent-text"]].map(([l, c], idx) => (
              <span key={idx} className="block overflow-hidden pb-[0.1em]">
                <span className={`h-line block ${c}`}>{l}</span>
              </span>
            ))}
          </h1>
          <p className="h-fade mt-4 max-w-xl text-sm leading-relaxed text-mute sm:mt-5 sm:text-lg">
            {hero.subtitle}
          </p>
          <div className="h-fade mt-5 grid max-w-xl grid-cols-3 gap-2 rounded-lg border border-accent/30 bg-card/75 p-3 backdrop-blur sm:mt-6 sm:gap-3 sm:p-3.5">
            <div className="border-r border-line pr-2">
              <p className="font-display text-xl font-bold leading-none text-accent sm:text-3xl">25+</p>
              <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-silver sm:text-[10px] sm:tracking-[0.16em]">Years Exp.</p>
            </div>
            <div className="border-r border-line pr-2">
              <p className="font-display text-sm font-bold leading-none text-white sm:text-2xl">CAR &amp; DIESEL</p>
              <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-mute sm:text-[10px] sm:tracking-[0.16em]">Engine Heads</p>
            </div>
            <div>
              <p className="font-display text-sm font-bold leading-none text-white sm:text-2xl">GONDAL</p>
              <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-mute sm:text-[10px] sm:tracking-[0.16em]">Workshop</p>
            </div>
          </div>
          <div className="h-fade mt-6 grid grid-cols-2 gap-2.5 sm:mt-7 sm:flex sm:flex-wrap sm:gap-3">
            <Button href="/services" size="md" className="w-full px-3 text-xs sm:w-auto sm:px-8 sm:py-4 sm:text-sm">Our Services</Button>
            <Button href="/products" variant="secondary" size="md" className="w-full px-3 text-xs sm:w-auto sm:px-8 sm:py-4 sm:text-sm">Shop Heads</Button>
            <Button href={buildWaUrl(phone, WA_MESSAGES.general)} variant="whatsapp" size="md" className="col-span-2 w-full sm:w-auto sm:px-8 sm:py-4 sm:text-sm">
              <MessageCircle size={16} /> Contact on WhatsApp
            </Button>
          </div>
          <p className="h-fade mt-7 flex items-center gap-2 text-sm uppercase tracking-[0.2em] text-silver">
            <MapPin size={16} className="text-accent" /> {hero.location}
          </p>
        </div>

        <div className="relative mx-auto aspect-[4/3] w-full max-w-[620px]">
          <div className="absolute left-1/2 top-1/2 h-[70%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/25 blur-[100px]" aria-hidden="true" />
          <motion.div style={{ rotateX: reduced ? 0 : rotX, rotateY: reduced ? 0 : rotY }} className="relative aspect-[4/3] w-full">
            <div className="h-img absolute inset-0">
              <div className="float-y relative h-full w-full">
                <Image src="/images/hero-head.jpg" alt="Silver aluminium engine cylinder head" fill priority sizes="(min-width:1024px) 40vw, 90vw" className="blend-screen object-contain" />
              </div>
            </div>
            {labels.map((l) => (
              <div key={l.t} className={`h-label absolute ${l.c}`}>
                <div className="float-y flex items-center gap-1.5 rounded-sm border border-accent/40 bg-ink/80 px-2 py-1 text-[8px] font-semibold tracking-[0.16em] text-silver backdrop-blur sm:gap-2 sm:px-3 sm:py-1.5 sm:text-[10px] sm:tracking-[0.22em]" style={{ animationDelay: `${l.d}s` }}>
                  <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-accent" />
                  {l.t}
                </div>
              </div>
            ))}
          </motion.div>
          <p className="absolute -bottom-2 right-0 hidden text-[10px] tracking-[0.3em] text-mute sm:block">ILLUSTRATIVE IMAGE · PLACEHOLDER</p>
        </div>
      </div>

      <div className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[10px] tracking-[0.4em] text-mute sm:flex" aria-hidden="true">
        SCROLL
        <span className="flex h-9 w-5 justify-center rounded-full border border-silver/40 pt-2">
          <span className="h-2 w-1 rounded bg-accent" style={{ animation: "scroll-cue 1.6s ease-in infinite" }} />
        </span>
      </div>
    </section>
  );
}
