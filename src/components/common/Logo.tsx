import { useId } from "react";
import Link from "next/link";

/**
 * Precision-machined octagonal cylinder-head crest with micrometer dial ring
 * and multi-chamber valve ports. Uses unique gradient IDs per instance.
 */
export function LogoMark({ size = 42, spin = false }: { size?: number; spin?: boolean }) {
  const uid = useId().replace(/:/g, "");
  const gSteel = `chr-steel-${uid}`;
  const gFire = `chr-fire-${uid}`;
  const gRim = `chr-rim-${uid}`;
  const gGlow = `chr-glow-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className="shrink-0 drop-shadow-[0_0_14px_rgba(255,106,0,0.35)] transition-transform duration-500 group-hover/logo:scale-105"
    >
      <defs>
        <linearGradient id={gSteel} x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2A313B" />
          <stop offset="50%" stopColor="#13171D" />
          <stop offset="100%" stopColor="#08090B" />
        </linearGradient>
        <linearGradient id={gFire} x1="14" y1="12" x2="50" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFD0A6" />
          <stop offset="45%" stopColor="#FF6A00" />
          <stop offset="100%" stopColor="#C84700" />
        </linearGradient>
        <linearGradient id={gRim} x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
          <stop offset="45%" stopColor="#BFC5CC" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#FF6A00" stopOpacity="0.95" />
        </linearGradient>
        <radialGradient id={gGlow} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FF6A00" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#FF6A00" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Ambient core glow */}
      <circle cx="32" cy="32" r="28" fill={`url(#${gGlow})`} />

      {/* Outer CNC micrometer dial ring */}
      <g
        className={spin ? "spin-slow origin-center" : ""}
        style={{ transformOrigin: "32px 32px", animationDuration: spin ? "12s" : undefined }}
      >
        <circle
          cx="32"
          cy="32"
          r="29"
          stroke="#BFC5CC"
          strokeOpacity="0.3"
          strokeWidth="1.2"
          strokeDasharray="2 3.5"
        />
        <circle
          cx="32"
          cy="32"
          r="29"
          stroke="#FF6A00"
          strokeOpacity="0.7"
          strokeWidth="1.6"
          strokeDasharray="10 36"
          strokeLinecap="round"
        />
      </g>

      {/* Forged octagonal steel shield */}
      <polygon
        points="32,7 49.5,14.5 57,32 49.5,49.5 32,57 14.5,49.5 7,32 14.5,14.5"
        fill={`url(#${gSteel})`}
        stroke={`url(#${gRim})`}
        strokeWidth="1.8"
      />
      <polygon
        points="32,10.5 47,17 53.5,32 47,47 32,53.5 17,47 10.5,32 17,17"
        stroke="#FFFFFF"
        strokeOpacity="0.08"
        strokeWidth="1"
      />

      {/* Precision cylinder head block silhouette */}
      <path
        d="M16.5 25 L20.5 20.5 H43.5 L47.5 25 V39 L43.5 43.5 H20.5 L16.5 39 Z"
        fill="#0B0D11"
        stroke="#BFC5CC"
        strokeOpacity="0.5"
        strokeWidth="1.35"
      />

      {/* Overhead cam & stud locks */}
      <path
        d="M21 20.5 V16 H25.5 V20.5 M38.5 20.5 V16 H43 V20.5 M21 43.5 V48 H25.5 V43.5 M38.5 43.5 V48 H43 V43.5"
        stroke={`url(#${gFire})`}
        strokeWidth="2.1"
        strokeLinecap="round"
      />

      {/* Gasket seal guide rails */}
      <path d="M17.5 25.5 H46.5 M17.5 38.5 H46.5" stroke="#BFC5CC" strokeOpacity="0.22" strokeWidth="1" />

      {/* Three precision combustion / valve seats */}
      <circle cx="23.5" cy="32" r="4" fill="#181C21" stroke={`url(#${gFire})`} strokeWidth="1.8" />
      <circle cx="32" cy="32" r="4.2" fill="#181C21" stroke="#FFFFFF" strokeOpacity="0.9" strokeWidth="1.7" />
      <circle cx="40.5" cy="32" r="4" fill="#181C21" stroke={`url(#${gFire})`} strokeWidth="1.8" />

      {/* Valve stem cores */}
      <circle cx="23.5" cy="32" r="1.4" fill="#FF6A00" />
      <circle cx="32" cy="32" r="1.5" fill="#FFD0A6" />
      <circle cx="40.5" cy="32" r="1.4" fill="#FF6A00" />
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="Chamunda Head Reparing – Home"
      className={`group/logo flex shrink-0 items-center gap-2.5 sm:gap-3 ${className}`}
    >
      <LogoMark size={38} />
      <span className="leading-none">
        <span className="font-display block bg-gradient-to-r from-white via-white to-silver bg-clip-text text-[18px] font-bold tracking-[0.11em] text-transparent transition-all duration-300 group-hover/logo:to-accent2 sm:text-[22px] sm:tracking-[0.13em]">
          CHAMUNDA
        </span>
        <span className="mt-0.5 flex items-center gap-1.5 text-[8.5px] font-bold tracking-[0.26em] text-accent sm:text-[9.5px] sm:tracking-[0.34em]">
          <span className="inline-block h-[1px] w-2.5 bg-accent/80 sm:w-3" />
          HEAD REPARING
        </span>
      </span>
    </Link>
  );
}
