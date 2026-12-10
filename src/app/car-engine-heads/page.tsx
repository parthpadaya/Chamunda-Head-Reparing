import type { Metadata } from "next";
import { CategoryPage } from "@/components/products/CategoryPage";

export const metadata: Metadata = {
  title: "Car Engine Heads – Repair & Sales",
  description: "Car cylinder head repair, reconditioning and sales at Chamunda Head Reparing, Gondal, Rajkot.",
};

export default function CarHeadsPage() {
  return (
    <CategoryPage
      kind="car"
      label="Car Engine Heads"
      title={["CAR ENGINE", "HEADS."]}
      text="Repair, reconditioning and sales for petrol car cylinder heads."
      image="/images/car-head.jpg"
      blurb="Car cylinder heads are precision components – small problems in the gasket face, valves or seats can affect how an engine runs. We inspect your car engine head first, then recommend the repair or reconditioning it actually needs. Reconditioned and new car engine heads are also available through the shop."
      serviceSlugs={["cylinder-head-repair", "cylinder-head-resurfacing", "valve-seat-repair"]}
    />
  );
}
