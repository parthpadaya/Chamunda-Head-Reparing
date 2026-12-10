const words = ["CAR ENGINE HEADS", "DIESEL ENGINE HEADS", "REPAIR", "RECONDITIONING", "RESTORATION", "SALES", "GONDAL · RAJKOT"];

export function Marquee() {
  const row = [...words, ...words];
  return (
    <div className="relative overflow-hidden border-y border-line bg-panel/80 py-5" aria-hidden="true">
      <div className="marquee flex w-max gap-10 whitespace-nowrap">
        {[...row, ...row].map((w, i) => (
          <span key={i} className="font-display flex items-center gap-10 text-3xl font-bold uppercase sm:text-5xl">
            <span className={i % 2 ? "outline-text" : "text-white/90"}>{w}</span>
            <span className="text-accent">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
