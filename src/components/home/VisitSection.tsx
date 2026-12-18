"use client";

import { Clock, MapPin, MessageCircle, Phone, Navigation } from "lucide-react";
import { Button } from "@/components/common/Button";
import { Reveal } from "@/components/common/Reveal";
import { WA_MESSAGES } from "@/data/business";
import { buildTelUrl, buildWaUrl, useSiteStore } from "@/store/site";

export function VisitSection({ heading = true }: { heading?: boolean }) {
  const business = useSiteStore((s) => s.business);
  const mapEmbed = `https://www.google.com/maps?q=${encodeURIComponent(business.mapQuery)}&output=embed`;
  const mapDirections = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(business.mapQuery)}`;

  return (
    <section className="relative py-20" aria-labelledby="visit">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 sm:px-8 lg:grid-cols-[1fr_1.2fr]">
        <Reveal>
          {heading && (
            <>
              <p className="mb-4 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.35em] text-accent"><span className="h-px w-8 bg-accent" />Find Us</p>
              <h2 id="visit" className="font-display text-4xl font-bold uppercase leading-tight sm:text-5xl">Visit {business.name}.</h2>
            </>
          )}
          <ul className="mt-8 space-y-5">
            <li className="flex gap-4"><MapPin className="mt-1 shrink-0 text-accent" /><div><p className="font-semibold">{business.name}</p><p className="text-mute">{business.address}</p></div></li>
            <li className="flex gap-4"><Phone className="mt-1 shrink-0 text-accent" /><div><p className="text-mute">Phone</p><a href={buildTelUrl(business.phone)} className="font-semibold hover:text-accent">{business.phone}</a></div></li>
            <li className="flex gap-4"><MessageCircle className="mt-1 shrink-0 text-[#25d366]" /><div><p className="text-mute">WhatsApp</p><a href={buildWaUrl(business.phone, WA_MESSAGES.general)} target="_blank" rel="noopener noreferrer" className="font-semibold hover:text-accent">{business.phone}</a></div></li>
            <li className="flex gap-4"><Clock className="mt-1 shrink-0 text-accent" /><div><p className="text-mute">Business hours</p>{business.hours.map((h) => <p key={h.day} className="text-sm"><span className="text-silver">{h.day}:</span> {h.time}</p>)}</div></li>
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href={buildTelUrl(business.phone)}><Phone size={15} /> Call Now</Button>
            <Button href={buildWaUrl(business.phone, WA_MESSAGES.general)} variant="whatsapp"><MessageCircle size={15} /> WhatsApp Us</Button>
            <Button href={mapDirections} variant="secondary"><Navigation size={15} /> Get Directions</Button>
          </div>
        </Reveal>
        <Reveal delay={0.15} className="glow-border overflow-hidden rounded-xl bg-card">
          <iframe title={`Map showing ${business.name}`} src={mapEmbed} loading="lazy" referrerPolicy="no-referrer" sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox" className="h-[360px] w-full border-0 grayscale invert-[0.92] contrast-[0.9] hue-rotate-180 lg:h-full lg:min-h-[420px]" />
        </Reveal>
      </div>
    </section>
  );
}
