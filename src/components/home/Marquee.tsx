const words = ["25+ YEARS EXPERIENCE", "CAR ENGINE HEADS", "DIESEL ENGINE HEADS", "REPAIR", "RECONDITIONING", "RESTORATION", "SALES", "GONDAL · RAJKOT"];

export function Marquee() {
  const row = [...words, ...words];
  return (
    <div className="relative overflow-hidden border-y border-line bg-panel/80 py-3.5 sm:py-5" aria-hidden="true">
      <div className="marquee flex w-max gap-6 whitespace-nowrap sm:gap-10">
        {[...row, ...row].map((w, i) => (
          <span key={i} className="font-display flex items-center gap-6 text-2xl font-bold uppercase sm:gap-10 sm:text-5xl">
            <span className={i % 2 ? "outline-text" : "text-white/90"}>{w}</span>
            <span className="text-accent">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
