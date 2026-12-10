import type { Metadata } from "next";
import { PageHero } from "@/components/common/PageHero";
import { GalleryGrid } from "@/components/gallery/GalleryGrid";
import { BeforeAfter } from "@/components/gallery/BeforeAfter";
import { SectionTitle } from "@/components/common/SectionTitle";
import { CtaBand } from "@/components/home/CtaBand";

export const metadata: Metadata = {
  title: "Our Work & Gallery",
  description: "Engine head restoration portfolio – before and after comparisons and gallery. Sample placeholder images until real work photos are added.",
};

export default function OurWorkPage() {
  return (
    <>
      <PageHero eyebrow="Our Work" title={["REAL WORK.", "RESTORED PERFORMANCE."]} text="Gallery and before/after comparison. The images shown are sample placeholders – real shop photographs will replace them." image="/images/after-restored.jpg" crumbs={[{ label: "Our Work" }]} />
      <section className="mx-auto max-w-5xl px-5 py-20 sm:px-8">
        <SectionTitle eyebrow="Before / After" title={["DRAG TO COMPARE."]} />
        <div className="mt-10"><BeforeAfter before="/images/before-damaged.jpg" after="/images/after-restored.jpg" /></div>
      </section>
      <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8">
        <SectionTitle eyebrow="Gallery" title={["ENGINE HEAD GALLERY."]} className="mb-10" />
        <GalleryGrid />
      </section>
      <CtaBand />
    </>
  );
}
