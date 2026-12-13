"use client";

import { ServiceCard } from "@/components/services/ServiceCard";
import { Stagger, StaggerItem } from "@/components/common/Reveal";
import { useSiteStore } from "@/store/site";

export function ServicesList() {
  const services = useSiteStore((s) => s.services);
  return (
    <Stagger className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {services.map((s, i) => (
        <StaggerItem key={s.slug}><ServiceCard s={s} index={i} /></StaggerItem>
      ))}
    </Stagger>
  );
}
