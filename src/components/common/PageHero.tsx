import Link from "next/link";
import Image from "next/image";
import { ChevronRight } from "lucide-react";
import { MaskText, Reveal } from "./Reveal";

export function PageHero({ title, eyebrow, text, image, crumbs }: { title: string[]; eyebrow: string; text?: string; image?: string; crumbs: { label: string; href?: string }[] }) {
  return (
    <section className="relative overflow-hidden border-b border-line pb-12 pt-28 sm:pb-16 sm:pt-44">
      {image && (
        <div className="absolute inset-0 -z-0">
          <Image src={image} alt="" fill priority sizes="100vw" className="object-cover opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-ink/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-ink/60" />
        </div>
      )}
      <div className="grid-lines absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="streak top-1/2" aria-hidden="true" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-8">
        <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1 text-[11px] uppercase tracking-[0.18em] text-mute sm:mb-8 sm:text-xs sm:tracking-[0.2em]">
          <Link href="/" className="hover:text-accent">Home</Link>
          {crumbs.map((c) => (
            <span key={c.label} className="flex items-center gap-1">
              <ChevronRight size={12} />
              {c.href ? <Link href={c.href} className="hover:text-accent">{c.label}</Link> : <span className="text-white">{c.label}</span>}
            </span>
          ))}
        </nav>
        <Reveal>
          <p className="mb-3 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-accent sm:mb-4 sm:text-xs sm:tracking-[0.35em]">
            <span className="h-px w-6 bg-accent sm:w-8" />
            {eyebrow}
          </p>
        </Reveal>
        <h1 className="font-display max-w-4xl text-4xl font-bold uppercase leading-[0.98] sm:text-6xl lg:text-7xl">
          <MaskText lines={title} />
        </h1>
        {text && (
          <Reveal delay={0.3}>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-mute sm:mt-6 sm:text-lg">{text}</p>
          </Reveal>
        )}
      </div>
    </section>
  );
}
