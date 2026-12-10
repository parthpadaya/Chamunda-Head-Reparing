import type { Metadata } from "next";
import { PageHero } from "@/components/common/PageHero";
import { TrackingForm } from "@/components/forms/TrackingForm";

export const metadata: Metadata = { title: "Repair Tracking (Demo)", description: "Track your engine head repair status. Demo interface – backend not connected." };

export default function RepairTrackingPage() {
  return (
    <>
      <PageHero eyebrow="Repair Tracking" title={["TRACK YOUR", "REPAIR."]} text="Enter your repair reference number to see its stage. Demo interface for now." crumbs={[{ label: "Repair Tracking" }]} />
      <section className="px-5 py-16 sm:px-8"><TrackingForm /></section>
    </>
  );
}
