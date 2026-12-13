"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSiteStore } from "@/store/site";
import { ServiceCard } from "@/components/services/ServiceCard";
import { SectionTitle } from "@/components/common/SectionTitle";
import { Button } from "@/components/common/Button";

/** Clean horizontal service carousel with arrow controls and native swipe. */
export function HorizontalServices() {
  const scroller = useRef<HTMLDivElement>(null);
  const services = useSiteStore((s) => s.services);

  const scrollByCard = (dir: -1 | 1) => {
    const el = scroller.current;
    if (!el) return;
    const step = Math.max(300, Math.round(el.clientWidth * 0.75));
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  return (
    <section className="relative overflow-hidden py-20 sm:py-28" aria-labelledby="services-home">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8" id="services-home">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionTitle eyebrow="What We Do" title={["EXPERT ENGINE HEAD", "REPAIR SERVICES."]} />
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 sm:flex">
              <button
                type="button"
                onClick={() => scrollByCard(-1)}
                aria-label="Scroll services left"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-card text-silver transition hover:border-accent hover:text-accent"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                onClick={() => scrollByCard(1)}
                aria-label="Scroll services right"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-card text-silver transition hover:border-accent hover:text-accent"
              >
                <ChevronRight size={18} />
              </button>
            </div>
            <Button href="/services" variant="secondary">All Services</Button>
          </div>
        </div>
      </div>

      <div
        ref={scroller}
        className="mx-auto mt-12 max-w-7xl overflow-x-auto px-5 pb-4 sm:px-8 [scrollbar-width:thin] snap-x snap-mandatory"
      >
        <div className="flex w-max gap-6">
          {services.map((s, i) => (
            <div key={s.slug} className="w-[80vw] shrink-0 snap-start sm:w-[330px] lg:w-[340px]">
              <ServiceCard s={s} index={i} />
            </div>
          ))}
        </div>
      </div>

      <p className="mx-auto mt-4 w-full max-w-7xl px-5 text-xs text-mute sm:px-8">
        Services shown are indicative – please confirm with the shop that your specific engine head can be handled.
      </p>
    </section>
  );
}
