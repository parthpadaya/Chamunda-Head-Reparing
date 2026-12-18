import Link from "next/link";

export function LogoMark({ size = 40, spin = false }: { size?: number; spin?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <g className={spin ? "spin-slow origin-center" : ""} style={{ transformOrigin: "24px 24px", animationDuration: spin ? "8s" : undefined }}>
        <circle cx="24" cy="24" r="21" stroke="#BFC5CC" strokeOpacity=".35" strokeWidth="1.2" strokeDasharray="3 4" />
      </g>
      <rect x="9" y="14" width="30" height="20" rx="3" fill="#181C21" stroke="#FF6A00" strokeWidth="1.5" />
      {[14, 21, 28, 35].map((x) => (
        <circle key={x} cx={x} cy="24" r="2.6" fill="#FF6A00" />
      ))}
      <path d="M9 18h30M9 30h30" stroke="#BFC5CC" strokeOpacity=".4" />
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" aria-label="Chamunda Head Reparing – Home" className={`flex shrink-0 items-center gap-2 sm:gap-3 ${className}`}>
      <LogoMark size={36} />
      <span className="leading-none">
        <span className="font-display block text-lg font-bold tracking-[0.1em] text-white sm:text-xl sm:tracking-[0.12em]">CHAMUNDA</span>
        <span className="block text-[9px] font-semibold tracking-[0.24em] text-accent sm:text-[10px] sm:tracking-[0.32em]">HEAD REPARING</span>
      </span>
    </Link>
  );
}
