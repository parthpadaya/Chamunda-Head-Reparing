"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { PROCESS_STAGES } from "@/data/services";
import { SectionTitle } from "@/components/common/SectionTitle";

/**
 * Six-stage interactive process timeline.
 * Desktop: interactive step selector with animated progress and stage preview.
 * Mobile: clean vertical timeline.
 */
export function ProcessTimeline() {
  const [active, setActive] = useState(0);
  const n = PROCESS_STAGES.length;
  const stage = PROCESS_STAGES[active];
  const progress = n > 1 ? active / (n - 1) : 1;

  const step = (dir: -1 | 1) => setActive((v) => (v + dir + n) % n);

  return (
    <section className="relative overflow-hidden py-20 sm:py-28" aria-labelledby="process-title">
      <div className="grid-lines-fine absolute inset-0 opacity-50" aria-hidden="true" />
      <div className="relative mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div id="process-title" className="flex flex-wrap items-end justify-between gap-6">
          <SectionTitle
            eyebrow="Our Process"
            title={["FROM INSPECTION", "TO RESTORATION."]}
            text="The work on every head depends on what inspection finds. Not every engine head needs every stage – this is the general path a head can follow."
          />
          <div className="hidden items-center gap-2 lg:flex">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous process stage"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-card text-silver transition hover:border-accent hover:text-accent"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next process stage"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-card text-silver transition hover:border-accent hover:text-accent"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {/* Desktop interactive stepper */}
        <div className="mt-14 hidden lg:block">
          <div className="relative">
            <div className="absolute left-0 right-0 top-5 h-px bg-line" />
            <div
              className="absolute left-0 top-5 h-[2px] bg-accent shadow-[0_0_12px_#ff6a00] transition-all duration-500"
              style={{ width: `${progress * 100}%` }}
            />
            <ol className="relative grid grid-cols-6 gap-4">
              {PROCESS_STAGES.map((s, i) => (
                <li key={s.title}>
                  <button
                    type="button"
                    onClick={() => setActive(i)}
                    className="group flex flex-col items-start text-left"
                    aria-current={i === active ? "step" : undefined}
                  >
                    <span
                      className={`font-display flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-bold transition-all duration-500 ${
                        i <= active
                          ? "border-accent bg-accent text-ink shadow-[0_0_20px_#ff6a00]"
                          : "border-line bg-card text-mute group-hover:border-accent"
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span
                      className={`font-display mt-4 pr-2 text-sm font-semibold uppercase tracking-wider transition-colors ${
                        i === active ? "text-white" : "text-mute group-hover:text-silver"
                      }`}
                    >
                      {s.title}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
          <div className="mt-10 grid grid-cols-2 items-center gap-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={active}
                initial={{ opacity: 0, x: -24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 24 }}
                transition={{ duration: 0.35 }}
              >
                <p className="font-display text-7xl font-bold text-white/10">0{active + 1}</p>
                <h3 className="font-display -mt-3 text-4xl font-bold uppercase">{stage.title}</h3>
                <p className="mt-4 max-w-md text-lg leading-relaxed text-mute">{stage.text}</p>
              </motion.div>
            </AnimatePresence>
            <div className="glow-border relative aspect-[16/9] overflow-hidden rounded-lg bg-card">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active}
                  className="absolute inset-0"
                  initial={{ opacity: 0, scale: 1.06 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45 }}
                >
                  <Image src={stage.image} alt={stage.title} fill sizes="50vw" className="object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/70 to-transparent" />
                </motion.div>
              </AnimatePresence>
              <span className="absolute bottom-3 right-4 text-[10px] tracking-[0.3em] text-silver">ILLUSTRATIVE IMAGE</span>
            </div>
          </div>
        </div>

        {/* Mobile vertical */}
        <ol className="relative ml-4 mt-12 space-y-10 border-l border-line pl-8 lg:hidden">
          {PROCESS_STAGES.map((s, i) => (
            <motion.li
              key={s.title}
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.5 }}
              className="relative"
            >
              <span className="font-display absolute -left-[3.15rem] flex h-9 w-9 items-center justify-center rounded-full border-2 border-accent bg-ink text-sm font-bold text-accent">
                {i + 1}
              </span>
              <div className="relative mb-4 aspect-[16/9] overflow-hidden rounded-md bg-card">
                <Image src={s.image} alt={s.title} fill sizes="90vw" className="object-cover" />
              </div>
              <h3 className="font-display text-2xl font-bold uppercase">{s.title}</h3>
              <p className="mt-2 text-mute">{s.text}</p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
