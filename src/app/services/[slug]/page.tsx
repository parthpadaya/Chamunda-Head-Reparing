import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { PageHero } from "@/components/common/PageHero";
import { Button } from "@/components/common/Button";
import { ImageReveal, Reveal, Stagger, StaggerItem } from "@/components/common/Reveal";
import { CtaBand } from "@/components/home/CtaBand";
import { SERVICES, getService } from "@/data/services";
import { getPublicSiteData } from "@/lib/server-store";
import { waLink } from "@/data/business";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const site = await getPublicSiteData();
  const s = site.services.find((x) => x.slug === slug) ?? getService(slug);
  return s ? { title: s.title, description: s.short } : { title: "Service not found" };
}

export default async function ServiceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const site = await getPublicSiteData();
  const s = site.services.find((x) => x.slug === slug) ?? getService(slug);
  if (!s) notFound();
  const others = site.services.filter((x) => x.slug !== s.slug).slice(0, 4);

  return (
    <>
      <PageHero eyebrow="Service" title={[s.title.toUpperCase()]} text={s.short} image={s.image} crumbs={[{ label: "Services", href: "/services" }, { label: s.title }]} />
      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <Reveal>
            <h2 className="font-display text-3xl font-bold uppercase">About this service</h2>
            <p className="mt-4 text-lg leading-relaxed text-silver">{s.description}</p>
          </Reveal>
          <Reveal className="mt-12">
            <h2 className="font-display text-3xl font-bold uppercase">Suitable for</h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {s.suitable.map((x) => (
                <li key={x} className="flex items-center gap-3 rounded-md border border-line bg-card p-4 text-sm"><CheckCircle2 size={18} className="shrink-0 text-accent" />{x}</li>
              ))}
            </ul>
          </Reveal>
          <div className="mt-12">
            <h2 className="font-display text-3xl font-bold uppercase">Repair process</h2>
            <p className="mt-2 text-sm text-mute">The actual work depends on inspection and the damage found.</p>
            <Stagger className="mt-6 space-y-4">
              {s.process.map((p, i) => (
                <StaggerItem key={p.title}>
                  <div className="glow-border flex gap-5 rounded-lg bg-card p-5">
                    <span className="font-display flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent text-lg font-bold text-ink">{i + 1}</span>
                    <div><h3 className="font-display text-lg font-semibold uppercase">{p.title}</h3><p className="mt-1 text-sm text-mute">{p.text}</p></div>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </div>
        <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
          <ImageReveal from="right" className="glow-border relative aspect-[4/5] overflow-hidden rounded-lg">
            <Image src={s.image} alt={s.title} fill sizes="(min-width:1024px) 35vw, 95vw" className="object-cover" />
            <span className="absolute bottom-3 right-3 text-[10px] tracking-[0.3em] text-silver">ILLUSTRATIVE IMAGE</span>
          </ImageReveal>
          <div className="glow-border rounded-lg bg-card p-6">
            <h3 className="font-display text-xl font-semibold uppercase">Need this service?</h3>
            <p className="mt-2 text-sm text-mute">The final quotation depends on physical inspection of your engine head.</p>
            <div className="mt-5 flex flex-col gap-3">
              <Button href={`/repair-enquiry?service=${encodeURIComponent(s.title)}`}>Repair Enquiry</Button>
              <Button href={waLink(`Hello Chamunda Head Reparing, I would like to enquire about: ${s.title}. Vehicle: ____ Engine: ____`)} variant="whatsapp"><MessageCircle size={15} /> WhatsApp</Button>
            </div>
          </div>
        </aside>
      </section>
      <section className="mx-auto max-w-7xl px-5 pb-10 sm:px-8">
        <h2 className="font-display mb-6 text-2xl font-bold uppercase">Other services</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {others.map((o) => (
            <Link key={o.slug} href={`/services/${o.slug}`} className="glow-border rounded-lg bg-card p-5 transition hover:-translate-y-1"><h3 className="font-display font-semibold uppercase">{o.title}</h3><p className="mt-2 text-xs text-accent">Learn more →</p></Link>
          ))}
        </div>
      </section>
      <CtaBand />
    </>
  );
}
