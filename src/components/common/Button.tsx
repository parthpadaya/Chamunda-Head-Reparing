"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode, type MouseEventHandler } from "react";
import { gsap } from "gsap";

type Variant = "primary" | "secondary" | "whatsapp" | "ghost";

interface Props {
  children: ReactNode;
  href?: string;
  onClick?: MouseEventHandler<HTMLElement>;
  variant?: Variant;
  className?: string;
  external?: boolean;
  type?: "button" | "submit";
  disabled?: boolean;
  magnetic?: boolean;
  size?: "sm" | "md" | "lg";
  ariaLabel?: string;
}

const variants: Record<Variant, string> = {
  primary: "bg-accent text-ink hover:bg-accent2 shadow-[0_0_30px_-6px_rgba(255,106,0,0.7)]",
  secondary: "border border-silver/40 text-white hover:border-accent hover:text-accent bg-white/[0.03] backdrop-blur",
  whatsapp: "bg-[#1fa855] text-white hover:bg-[#25c564]",
  ghost: "text-silver hover:text-accent",
};
const sizes = { sm: "px-4 py-2 text-xs", md: "px-6 py-3 text-sm", lg: "px-8 py-4 text-sm" };

export function Button({ children, href, onClick, variant = "primary", className = "", external, type = "button", disabled, magnetic = true, size = "md", ariaLabel }: Props) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !magnetic) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.matchMedia("(pointer: coarse)").matches) return;
    const xTo = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });
    const move = (e: MouseEvent) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * 0.25);
      yTo((e.clientY - (r.top + r.height / 2)) * 0.35);
    };
    const leave = () => {
      xTo(0);
      yTo(0);
    };
    el.addEventListener("mousemove", move);
    el.addEventListener("mouseleave", leave);
    return () => {
      el.removeEventListener("mousemove", move);
      el.removeEventListener("mouseleave", leave);
    };
  }, [magnetic]);

  const cls = `group relative inline-flex select-none items-center justify-center gap-2 overflow-hidden rounded-sm font-display font-semibold uppercase tracking-[0.14em] transition-colors duration-300 active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-50 ${sizes[size]} ${variants[variant]} ${className}`;

  const inner = (
    <>
      <span className="pointer-events-none absolute inset-0 -translate-x-full bg-white/25 skew-x-[-20deg] transition-transform duration-700 group-hover:translate-x-full" />
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </>
  );

  if (href) {
    if (external || href.startsWith("http") || href.startsWith("tel:")) {
      return (
        <a ref={(n) => { ref.current = n; }} href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className={cls} onClick={onClick} aria-label={ariaLabel}>
          {inner}
        </a>
      );
    }
    return (
      <Link ref={(n) => { ref.current = n; }} href={href} className={cls} onClick={onClick} aria-label={ariaLabel}>
        {inner}
      </Link>
    );
  }
  return (
    <button ref={(n) => { ref.current = n; }} type={type} onClick={onClick} disabled={disabled} className={cls} aria-label={ariaLabel}>
      {inner}
    </button>
  );
}
