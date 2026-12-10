import type { Metadata } from "next";
import { CategoryPage } from "@/components/products/CategoryPage";

export const metadata: Metadata = {
  title: "Diesel Engine Heads – Repair, Restoration & Sales",
  description: "Diesel cylinder head repair, restoration and reconditioned diesel heads at Chamunda Head Reparing, Gondal, Rajkot.",
};

export default function DieselHeadsPage() {
  return (
    <CategoryPage
      kind="diesel"
      label="Diesel Engine Heads"
      title={["DIESEL ENGINE", "HEADS."]}
      text="Diesel engine head restoration, reconditioning and sales."
      image="/images/diesel-head.jpg"
      blurb="Diesel engines work their heads hard. We offer inspection-based restoration and reconditioning for diesel cylinder heads, along with reconditioned and new diesel engine heads through the shop. What your head needs is decided by physical inspection."
      serviceSlugs={["engine-head-restoration", "cylinder-head-reconditioning", "crack-inspection", "pressure-testing"]}
    />
  );
}
