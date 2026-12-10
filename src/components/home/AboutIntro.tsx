import Image from "next/image";
import { SectionTitle } from "@/components/common/SectionTitle";
import { ImageReveal, Reveal, Stagger, StaggerItem } from "@/components/common/Reveal";
import { Parallax } from "@/components/animations/Parallax";
import { Button } from "@/components/common/Button";

const chips = ["Car Engine Heads", "Diesel Engine Heads", "Repair", "Reconditioning", "Restoration", "Sales"];

export function AboutIntro() {
  return (
    <section className="relative overflow-hidden py-24 sm:py-32" aria-labelledby="about-intro">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-2" id="about-intro">
        <div>
          <SectionTitle eyebrow="About Chamunda" title={["PRECISION IS", "OUR PASSION."]} />
          <Reveal delay={0.2}>
            <p className="mt-8 text-lg leading-relaxed text-silver">
              We provide engine head repair and reconditioning solutions for car and diesel engines. From inspection and restoration to engine head sales, our focus is on dependable workmanship and quality automotive components.
            </p>
            <p className="mt-4 leading-relaxed text-mute">
              Chamunda Head Reparing is an automotive workshop specializing in car and diesel engine head repair and sales, located opposite the Bus Stand in Gondal, Rajkot.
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
        <div className="relative grid grid-cols-2 gap-4">
          <Parallax amount={24} className="pt-8">
            <ImageReveal from="bottom" className="glow-border relative aspect-[3/4] overflow-hidden rounded-lg bg-panel">
              <Image src="/images/inspection.jpg" alt="Engine head being inspected with measuring tools" fill sizes="(min-width:1024px) 25vw, 45vw" className="object-cover" />
            </ImageReveal>
          </Parallax>
          <Parallax amount={-24}>
            <ImageReveal from="bottom" className="glow-border relative aspect-[3/4] overflow-hidden rounded-lg bg-panel">
              <Image src="/images/valves.jpg" alt="Close-up of engine valves" fill sizes="(min-width:1024px) 25vw, 45vw" className="object-cover" />
            </ImageReveal>
          </Parallax>
          <p className="absolute -bottom-6 right-0 text-[10px] uppercase tracking-[0.3em] text-mute">Illustrative images · placeholders</p>
        </div>
      </div>
    </section>
  );
}
