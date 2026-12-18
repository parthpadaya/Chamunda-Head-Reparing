"use client";

import { useRef, type ReactNode } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useIsDesktop, useReducedMotionPref } from "@/hooks/useMotion";

/**
 * Scroll-linked 3D circular wheel arc section wrapper.
 * Curves each section smoothly along a vertical cylindrical arc as you scroll,
 * flattening to 0deg at center viewport for crisp readability and interaction.
 */
export function Section3D({
  children,
  className = "",
  subtle = false,
}: {
  children: ReactNode;
  className?: string;
  subtle?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotionPref();
  const desktop = useIsDesktop(768);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "center center", "end start"],
  });

  const maxTilt = subtle ? 2 : desktop ? 8.5 : 4.5;
  const arcX = !desktop ? 0 : subtle ? 8 : 26;
  const minScale = subtle ? 0.985 : desktop ? 0.94 : 0.965;
  const rotateX = useTransform(scrollYProgress, [0, 0.5, 1], [-maxTilt, 0, maxTilt]);
  const rotateY = useTransform(scrollYProgress, [0, 0.5, 1], [subtle || !desktop ? 0 : 2.5, 0, subtle || !desktop ? 0 : -2.5]);
  const x = useTransform(scrollYProgress, [0, 0.5, 1], [arcX, 0, -arcX]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [minScale, 1, minScale]);
  const y = useTransform(scrollYProgress, [0, 0.5, 1], [subtle ? 10 : desktop ? 28 : 16, 0, subtle ? -10 : desktop ? -28 : -16]);

  if (!desktop || reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={ref} style={{ perspective: "1400px" }} className={`overflow-x-clip ${className}`}>
      <motion.div style={{ rotateX, rotateY, x, scale, y, transformOrigin: "center center" }}>
        {children}
      </motion.div>
    </div>
  );
}
