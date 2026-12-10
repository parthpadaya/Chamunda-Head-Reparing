import type { Metadata } from "next";
import { PageHero } from "@/components/common/PageHero";
import { ServiceCard } from "@/components/services/ServiceCard";
import { ProcessTimeline } from "@/components/services/ProcessTimeline";
import { CtaBand } from "@/components/home/CtaBand";
import { Stagger, StaggerItem } from "@/components/common/Reveal";
import { SERVICES } from "@/data/services";

export const metadata: Metadata = {
  title: "Engine Head Repair Services",
  description: "Cylinder head repair, reconditioning, resurfacing, valve seat repair, valve guide replacement, pressure testing and crack inspection in Gondal, Rajkot.",
};

export default function ServicesPage() {
  return (
    <>
      <PageHero eyebrow="Services" title={["EXPERT ENGINE HEAD", "REPAIR SERVICES."]} text="Inspection-led repair and reconditioning for car and diesel engine heads." image="/images/workshop-machining.jpg" crumbs={[{ label: "Services" }]} />
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <Stagger className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((s, i) => (
            <StaggerItem key={s.slug}><ServiceCard s={s} index={i} /></StaggerItem>
          ))}
        </Stagger>
        <p className="mt-8 text-sm text-mute">Services listed are indicative and should be confirmed with the shop for your specific engine head. The final repair quotation depends on physical inspection.</p>
      </section>
      <ProcessTimeline />
      <CtaBand />
    </>
  );
}
