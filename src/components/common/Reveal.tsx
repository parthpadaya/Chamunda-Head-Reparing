"use client";

import { motion, type Variants } from "framer-motion";
import type { ReactNode } from "react";
import { useIsDesktop, useReducedMotionPref } from "@/hooks/useMotion";

export function Reveal({ children, delay = 0, y = 24, className = "", as = "div" }: { children: ReactNode; delay?: number; y?: number; className?: string; as?: "div" | "li" | "section" | "article" }) {
  const desktop = useIsDesktop(768);
  const reduced = useReducedMotionPref();
  if (!desktop || reduced) {
    const Tag = as;
    return <Tag className={className}>{children}</Tag>;
  }
  const M = motion[as];
  return (
    <M
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </M>
  );
}

const container: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
const item: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
};

export function Stagger({ children, className = "" }: { children: ReactNode; className?: string }) {
  const desktop = useIsDesktop(768);
  const reduced = useReducedMotionPref();
  if (!desktop || reduced) {
    return <div className={className}>{children}</div>;
  }
  return (
    <motion.div className={className} variants={container} initial="hidden" whileInView="show" viewport={{ once: true, amount: "some" }}>
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className = "" }: { children: ReactNode; className?: string }) {
  const desktop = useIsDesktop(768);
  const reduced = useReducedMotionPref();
  if (!desktop || reduced) {
    return <div className={className}>{children}</div>;
  }
  return (
    <motion.div className={className} variants={item}>
      {children}
    </motion.div>
  );
}

/** Image reveal with smooth fade and scale (avoids clipPath unit-mismatch issues). */
export function ImageReveal({ children, className = "", from = "left" }: { children: ReactNode; className?: string; from?: "left" | "right" | "bottom" }) {
  const desktop = useIsDesktop(768);
  const reduced = useReducedMotionPref();
  if (!desktop || reduced) {
    return <div className={className}>{children}</div>;
  }
  const offset = from === "left" ? { x: -24, y: 0 } : from === "right" ? { x: 24, y: 0 } : { x: 0, y: 24 };
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, ...offset, scale: 1.03 }}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** Masked line-by-line text reveal. */
export function MaskText({ lines, className = "", delay = 0 }: { lines: string[]; className?: string; delay?: number }) {
  const desktop = useIsDesktop(768);
  const reduced = useReducedMotionPref();
  if (!desktop || reduced) {
    return (
      <span className={className}>
        {lines.map((l, i) => (
          <span key={i} className="block pb-[0.06em]">{l}</span>
        ))}
      </span>
    );
  }
  return (
    <span className={className}>
      {lines.map((l, i) => (
        <span key={i} className="block overflow-hidden pb-[0.08em]">
          <motion.span
            className="block"
            initial={{ y: "100%", opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.7, delay: delay + i * 0.1, ease: [0.22, 1, 0.36, 1] }}
          >
            {l}
          </motion.span>
        </span>
      ))}
    </span>
  );
}
