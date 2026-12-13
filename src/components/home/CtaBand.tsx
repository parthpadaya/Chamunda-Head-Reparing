"use client";

import { MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/common/Button";
import { Reveal } from "@/components/common/Reveal";
import { WA_MESSAGES } from "@/data/business";
import { buildTelUrl, buildWaUrl, useSiteStore } from "@/store/site";

export function CtaBand({ title = "NEED YOUR ENGINE HEAD REPAIRED?" }: { title?: string }) {
  const phone = useSiteStore((s) => s.business.phone);
  return (
    <section className="relative px-5 py-16 sm:px-8">
      <Reveal className="metal-bg glow-border relative mx-auto max-w-7xl overflow-hidden rounded-2xl px-6 py-16 text-center sm:px-16">
        <div className="grid-lines-fine absolute inset-0 opacity-70" aria-hidden="true" />
        <div className="streak top-6" aria-hidden="true" />
        <div className="absolute left-1/2 top-0 h-40 w-[60%] -translate-x-1/2 bg-accent/20 blur-[90px]" aria-hidden="true" />
        <div className="relative">
          <h2 className="font-display text-4xl font-bold uppercase leading-tight sm:text-6xl">{title}</h2>
          <p className="mx-auto mt-5 max-w-xl text-mute">Send us your vehicle and engine details. The final repair quotation depends on physical inspection of the head.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button href="/repair-enquiry" size="lg">Get Repair Quote</Button>
            <Button href={buildWaUrl(phone, WA_MESSAGES.repair)} variant="whatsapp" size="lg"><MessageCircle size={16} /> WhatsApp Us</Button>
            <Button href={buildTelUrl(phone)} variant="secondary" size="lg"><Phone size={16} /> {phone}</Button>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
