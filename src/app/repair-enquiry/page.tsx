import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/common/PageHero";
import { RepairForm } from "@/components/forms/RepairForm";

export const metadata: Metadata = {
  title: "Repair Enquiry & Quote Request",
  description: "Request an engine head repair quote from Chamunda Head Reparing. Final quotation depends on physical inspection.",
};

export default function RepairEnquiryPage() {
  return (
    <>
      <PageHero eyebrow="Repair Enquiry" title={["NEED YOUR ENGINE HEAD", "REPAIRED?"]} text="Tell us about your vehicle and the problem. The final repair quotation depends on physical inspection." image="/images/before-damaged.jpg" crumbs={[{ label: "Repair Enquiry" }]} />
      <section className="px-5 py-16 sm:px-8">
        <Suspense fallback={<div className="mx-auto h-96 max-w-3xl animate-pulse rounded-2xl bg-card" />}>
          <RepairForm />
        </Suspense>
      </section>
    </>
  );
}
