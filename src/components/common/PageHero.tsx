import Link from "next/link";
import Image from "next/image";
import { ChevronRight } from "lucide-react";
import { MaskText, Reveal } from "./Reveal";

export function PageHero({ title, eyebrow, text, image, crumbs }: { title: string[]; eyebrow: string; text?: string; image?: string; crumbs: { label: string; href?: string }[] }) {
  return (
    <section className="relative overflow-hidden border-b border-line pb-16 pt-36 sm:pt-44">
      {image && (
        <div className="absolute inset-0 -z-0">
          <Image src={image} alt="" fill priority sizes="100vw" className="object-cover opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-ink/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-ink/60" />
        </div>
      )}
      <div className="grid-lines absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="streak top-1/2" aria-hidden="true" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-1 text-xs uppercase tracking-[0.2em] text-mute">
          <Link href="/" className="hover:text-accent">Home</Link>
          {crumbs.map((c) => (
            <span key={c.label} className="flex items-center gap-1">
              <ChevronRight size={12} />
              {c.href ? <Link href={c.href} className="hover:text-accent">{c.label}</Link> : <span className="text-white">{c.label}</span>}
            </span>
          ))}
        </nav>
        <Reveal>
          <p className="mb-4 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.35em] text-accent">
            <span className="h-px w-8 bg-accent" />
            {eyebrow}
          </p>
        </Reveal>
        <h1 className="font-display max-w-4xl text-5xl font-bold uppercase leading-[0.98] sm:text-6xl lg:text-7xl">
          <MaskText lines={title} />
        </h1>
        {text && (
          <Reveal delay={0.3}>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-mute">{text}</p>
          </Reveal>
        )}
      </div>
    </section>
  );
}
