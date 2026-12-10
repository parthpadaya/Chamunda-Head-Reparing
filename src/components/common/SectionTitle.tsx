import { MaskText, Reveal } from "./Reveal";

export function SectionTitle({ eyebrow, title, text, align = "left", className = "" }: { eyebrow?: string; title: string[]; text?: string; align?: "left" | "center"; className?: string }) {
  return (
    <div className={`${align === "center" ? "mx-auto text-center" : ""} max-w-3xl ${className}`}>
      {eyebrow && (
        <Reveal>
          <p className={`mb-4 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.35em] text-accent ${align === "center" ? "justify-center" : ""}`}>
            <span className="h-px w-8 bg-accent" />
            {eyebrow}
          </p>
        </Reveal>
      )}
      <h2 className="font-display text-4xl font-bold uppercase leading-[1.02] sm:text-5xl lg:text-6xl">
        <MaskText lines={title} />
      </h2>
      {text && (
        <Reveal delay={0.25}>
          <p className="mt-6 text-base leading-relaxed text-mute sm:text-lg">{text}</p>
        </Reveal>
      )}
    </div>
  );
}
