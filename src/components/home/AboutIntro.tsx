import Image from "next/image";
import { SectionTitle } from "@/components/common/SectionTitle";
import { ImageReveal, Reveal, Stagger, StaggerItem } from "@/components/common/Reveal";
import { Parallax } from "@/components/animations/Parallax";
import { Button } from "@/components/common/Button";

const chips = ["25+ Years Experience", "Car Engine Heads", "Diesel Engine Heads", "Repair", "Reconditioning", "Restoration", "Sales"];

export function AboutIntro() {
  return (
    <section className="relative overflow-hidden py-16 sm:py-32" aria-labelledby="about-intro">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:gap-14 sm:px-8 lg:grid-cols-2" id="about-intro">
        <div>
          <SectionTitle eyebrow="About Chamunda" title={["PRECISION IS", "OUR PASSION."]} />
          <Reveal delay={0.2}>
            <p className="mt-8 text-lg leading-relaxed text-silver">
              With over <strong className="text-accent">25+ years of experience</strong> in engine head repair and reconditioning for car and diesel engines, our focus is on dependable workmanship and quality automotive components.
            </p>
            <p className="mt-4 leading-relaxed text-mute">
              Chamunda Head Reparing is a trusted automotive workshop specializing in car and diesel engine head repair and sales, located opposite the Bus Stand in Gondal, Rajkot.
            </p>
          </Reveal>
          <Stagger className="mt-8 flex flex-wrap gap-2.5">
            {chips.map((c) => (
              <StaggerItem key={c}>
                <span className="rounded-full border border-line bg-card px-4 py-2 text-xs font-semibold uppercase tracking-[0.15em] text-silver">{c}</span>
              </StaggerItem>
            ))}
          </Stagger>
          <Reveal delay={0.3} className="mt-10">
            <Button href="/about" variant="secondary">More About Us</Button>
          </Reveal>
        </div>
        <div className="relative grid grid-cols-2 gap-3 pb-8 sm:gap-4 sm:pb-0">
          <Parallax amount={24} className="pt-6 sm:pt-8">
            <ImageReveal from="bottom" className="glow-border relative aspect-[3/4] overflow-hidden rounded-lg bg-panel">
              <Image src="/images/inspection.jpg" alt="Engine head being inspected with measuring tools" fill sizes="(min-width:1024px) 25vw, 45vw" className="object-cover" />
            </ImageReveal>
          </Parallax>
          <Parallax amount={-24}>
            <ImageReveal from="bottom" className="glow-border relative aspect-[3/4] overflow-hidden rounded-lg bg-panel">
              <Image src="/images/valves.jpg" alt="Close-up of engine valves" fill sizes="(min-width:1024px) 25vw, 45vw" className="object-cover" />
            </ImageReveal>
          </Parallax>
          <div className="glow-border absolute bottom-1 left-2 z-10 rounded-lg bg-ink/95 px-4 py-2.5 shadow-2xl backdrop-blur sm:-bottom-3 sm:left-3 sm:px-5 sm:py-3.5">
            <p className="font-display text-2xl font-bold leading-none text-accent sm:text-4xl">25+ YEARS</p>
            <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-silver sm:text-[10px] sm:tracking-[0.22em]">
              Experience In Engine Head Repair
            </p>
          </div>
          <p className="absolute -bottom-5 right-0 text-[9px] uppercase tracking-[0.22em] text-mute sm:-bottom-6 sm:text-[10px] sm:tracking-[0.3em]">Illustrative images</p>
        </div>
      </div>
    </section>
  );
}
