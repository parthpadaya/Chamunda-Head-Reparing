import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/common/PageHero";
import { TrackingForm } from "@/components/forms/TrackingForm";

export const metadata: Metadata = {
  title: "Repair Tracking",
  description: "Track your engine head repair status with your reference number at Chamunda Head Reparing.",
};

export default function RepairTrackingPage() {
  return (
    <>
      <PageHero
        eyebrow="Repair Tracking"
        title={["TRACK YOUR", "REPAIR."]}
        text="Enter your repair reference number to check the current workshop stage."
        crumbs={[{ label: "Repair Tracking" }]}
      />
      <section className="px-5 py-16 sm:px-8">
        <Suspense fallback={<div className="mx-auto h-64 max-w-3xl animate-pulse rounded-2xl bg-card" />}>
          <TrackingForm />
        </Suspense>
      </section>
    </>
  );
}
