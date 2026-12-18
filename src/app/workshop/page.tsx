import type { Metadata } from "next";
import Image from "next/image";
import { PageHero } from "@/components/common/PageHero";
import { CtaBand } from "@/components/home/CtaBand";
import { ImageReveal, Reveal } from "@/components/common/Reveal";
import { Parallax } from "@/components/animations/Parallax";
import { SectionTitle } from "@/components/common/SectionTitle";

export const metadata: Metadata = {
  title: "Workshop",
  description: "Workshop at Chamunda Head Reparing – engine head inspection, machining and component restoration in Gondal, Rajkot.",
};

const blocks = [
  { t: "Workshop Environment", d: "A place where engine heads are inspected and worked on.", img: "/images/workshop-bench.jpg" },
  { t: "Repair Equipment", d: "Equipment used for engine head repair and machining.", img: "/images/workshop-machining.jpg" },
  { t: "Engine Head Inspections", d: "Measuring and checking the head before any decision is made.", img: "/images/inspection.jpg" },
  { t: "Component Restoration", d: "Valves, seats and guides restored or replaced as needed.", img: "/images/engine-parts.jpg" },
];

export default function WorkshopPage() {
  return (
    <>
      <PageHero eyebrow="Workshop · 25+ Years Experience" title={["WHERE PRECISION", "MEETS EXPERIENCE."]} text="Over 25 years of hands-on car and diesel engine head inspection, machining, and restoration in Gondal, Rajkot." image="/images/workshop-bench.jpg" crumbs={[{ label: "Workshop" }]} />
      <section className="mx-auto max-w-7xl space-y-24 px-5 py-20 sm:px-8">
        {blocks.map((b, i) => (
          <div key={b.t} className={`grid items-center gap-10 lg:grid-cols-2 ${i % 2 ? "lg:[&>*:first-child]:order-2" : ""}`}>
            <ImageReveal from={i % 2 ? "right" : "left"} className="glow-border relative aspect-[16/10] overflow-hidden rounded-lg">
              <Parallax amount={25} className="absolute inset-0 scale-110"><Image src={b.img} alt={b.t} fill sizes="(min-width:1024px) 50vw, 95vw" className="object-cover" /></Parallax>
              <span className="absolute bottom-3 right-4 text-[10px] tracking-[0.3em] text-silver">PLACEHOLDER IMAGE</span>
            </ImageReveal>
            <Reveal>
              <p className="font-display text-7xl font-bold text-white/10">0{i + 1}</p>
              <h2 className="font-display -mt-4 text-4xl font-bold uppercase">{b.t}</h2>
              <p className="mt-4 max-w-md text-lg text-mute">{b.d}</p>
            </Reveal>
          </div>
        ))}
      </section>
      <section className="mx-auto max-w-7xl px-5 pb-10 sm:px-8">
        <SectionTitle eyebrow="Machining Gallery" title={["PROCESS DETAILS."]} />
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          {["/images/valves.jpg", "/images/before-damaged.jpg", "/images/after-restored.jpg", "/images/hero-head.jpg"].map((s, i) => (
            <ImageReveal key={s} from="bottom" className="glow-border relative aspect-square overflow-hidden rounded-lg">
              <Image src={s} alt={`Workshop detail ${i + 1}`} fill sizes="25vw" className="object-cover transition duration-700 hover:scale-110" />
            </ImageReveal>
          ))}
        </div>
      </section>
      <CtaBand />
    </>
  );
}
