import type { Metadata } from "next";
import Image from "next/image";
import { PageHero } from "@/components/common/PageHero";
import { AboutIntro } from "@/components/home/AboutIntro";
import { WhyChoose } from "@/components/home/WhyChoose";
import { CtaBand } from "@/components/home/CtaBand";
import { ImageReveal, Reveal } from "@/components/common/Reveal";
import { SectionTitle } from "@/components/common/SectionTitle";
import { Parallax } from "@/components/animations/Parallax";
import { BUSINESS } from "@/data/business";

export const metadata: Metadata = {
  title: "About Us",
  description: "Chamunda Head Reparing brings 25+ years of experience in Gondal, Rajkot specializing in car and diesel engine head repair and sales.",
};

export default function AboutPage() {
  return (
    <>
      <PageHero eyebrow="About Us" title={["PRECISION IS", "OUR PASSION."]} text={BUSINESS.support} image="/images/workshop-bench.jpg" crumbs={[{ label: "About" }]} />
      <AboutIntro />
      <section className="relative overflow-hidden py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-2">
          <ImageReveal className="glow-border relative aspect-[4/3] overflow-hidden rounded-lg">
            <Parallax amount={20} className="absolute inset-0 scale-110"><Image src="/images/car-head.jpg" alt="Car engine head close-up" fill sizes="50vw" className="object-cover" /></Parallax>
          </ImageReveal>
          <div>
            <SectionTitle eyebrow="What We Specialize In" title={["CAR & DIESEL", "ENGINE HEADS."]} />
            <Reveal delay={0.2}>
              <ul className="mt-8 space-y-3 text-silver">
                {["Car engine heads", "Diesel engine heads", "Engine head repair", "Engine head reconditioning", "Engine head restoration", "Engine head sales", "Automotive engine components"].map((x) => (
                  <li key={x} className="flex items-center gap-3 border-b border-line pb-3"><span className="h-2 w-2 rotate-45 bg-accent" />{x}</li>
                ))}
              </ul>
              <p className="mt-6 rounded-lg border border-accent/40 bg-accent/10 px-4 py-3 text-sm text-silver">
                Backed by <strong className="text-accent">25+ years of workshop experience</strong> in car and diesel cylinder head repair, reconditioning, and sales in Gondal, Rajkot.
              </p>
            </Reveal>
          </div>
        </div>
      </section>
      <WhyChoose />
      <CtaBand />
    </>
  );
}
