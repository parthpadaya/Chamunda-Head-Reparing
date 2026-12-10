import { Clock, MapPin, MessageCircle, Phone, Navigation } from "lucide-react";
import { Button } from "@/components/common/Button";
import { Reveal } from "@/components/common/Reveal";
import { BUSINESS, MAP_DIRECTIONS, MAP_EMBED, WA_MESSAGES, waLink } from "@/data/business";

export function VisitSection({ heading = true }: { heading?: boolean }) {
  return (
    <section className="relative py-20" aria-labelledby="visit">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 sm:px-8 lg:grid-cols-[1fr_1.2fr]">
        <Reveal>
          {heading && (
            <>
              <p className="mb-4 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.35em] text-accent"><span className="h-px w-8 bg-accent" />Find Us</p>
              <h2 id="visit" className="font-display text-4xl font-bold uppercase leading-tight sm:text-5xl">Visit Chamunda Head Reparing.</h2>
            </>
          )}
          <ul className="mt-8 space-y-5">
            <li className="flex gap-4"><MapPin className="mt-1 shrink-0 text-accent" /><div><p className="font-semibold">{BUSINESS.name}</p><p className="text-mute">{BUSINESS.address}</p></div></li>
            <li className="flex gap-4"><Phone className="mt-1 shrink-0 text-accent" /><div><p className="text-mute">Phone</p><a href={BUSINESS.tel} className="font-semibold hover:text-accent">{BUSINESS.phone}</a></div></li>
            <li className="flex gap-4"><MessageCircle className="mt-1 shrink-0 text-[#25d366]" /><div><p className="text-mute">WhatsApp</p><a href={waLink(WA_MESSAGES.general)} target="_blank" rel="noopener noreferrer" className="font-semibold hover:text-accent">{BUSINESS.phone}</a></div></li>
            <li className="flex gap-4"><Clock className="mt-1 shrink-0 text-accent" /><div><p className="text-mute">Business hours (placeholder – to be updated)</p>{BUSINESS.hours.map((h) => <p key={h.day} className="text-sm"><span className="text-silver">{h.day}:</span> {h.time}</p>)}</div></li>
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href={BUSINESS.tel}><Phone size={15} /> Call Now</Button>
            <Button href={waLink(WA_MESSAGES.general)} variant="whatsapp"><MessageCircle size={15} /> WhatsApp Us</Button>
            <Button href={MAP_DIRECTIONS} variant="secondary"><Navigation size={15} /> Get Directions</Button>
          </div>
        </Reveal>
        <Reveal delay={0.15} className="glow-border overflow-hidden rounded-xl bg-card">
          <iframe title="Map showing Chamunda Head Reparing, Gondal" src={MAP_EMBED} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-[360px] w-full border-0 grayscale invert-[0.92] contrast-[0.9] hue-rotate-180 lg:h-full lg:min-h-[420px]" />
        </Reveal>
      </div>
    </section>
  );
}
