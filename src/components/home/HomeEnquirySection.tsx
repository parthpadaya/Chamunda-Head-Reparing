"use client";

import { Suspense, useState } from "react";
import { MessageCircle, Phone, Wrench, Mail } from "lucide-react";
import { SectionTitle } from "@/components/common/SectionTitle";
import { Button } from "@/components/common/Button";
import { RepairForm } from "@/components/forms/RepairForm";
import { ContactForm } from "@/components/forms/ContactForm";
import { WA_MESSAGES } from "@/data/business";
import { buildTelUrl, buildWaUrl, useSiteStore } from "@/store/site";

/** Embedded Repair Quote & Quick Contact form section for the home page. */
export function HomeEnquirySection() {
  const [tab, setTab] = useState<"repair" | "contact">("repair");
  const phone = useSiteStore((s) => s.business.phone);

  return (
    <section id="enquiry-form" className="relative scroll-mt-20 py-20 sm:py-28" aria-labelledby="home-enquiry">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div id="home-enquiry">
            <SectionTitle
              eyebrow="Online Enquiry"
              title={["NEED YOUR ENGINE HEAD", "REPAIRED?"]}
              text="Fill in the repair quote form or send a quick message right here. The final repair quotation depends on physical inspection of the head."
            />
          </div>
          <div className="flex flex-wrap gap-3">
            <Button href={buildWaUrl(phone, WA_MESSAGES.repair)} variant="whatsapp" size="md">
              <MessageCircle size={16} /> WhatsApp Us
            </Button>
            <Button href={buildTelUrl(phone)} variant="secondary" size="md">
              <Phone size={16} /> {phone}
            </Button>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap gap-2" role="tablist" aria-label="Enquiry form type">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "repair"}
            onClick={() => setTab("repair")}
            className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] transition ${
              tab === "repair"
                ? "border-accent bg-accent text-ink"
                : "border-line bg-card text-silver hover:border-accent"
            }`}
          >
            <Wrench size={14} /> Repair Quote Form
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "contact"}
            onClick={() => setTab("contact")}
            className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] transition ${
              tab === "contact"
                ? "border-accent bg-accent text-ink"
                : "border-line bg-card text-silver hover:border-accent"
            }`}
          >
            <Mail size={14} /> Quick Contact Form
          </button>
        </div>

        <div className="mt-8">
          {tab === "repair" ? (
            <Suspense fallback={<div className="mx-auto h-96 max-w-3xl animate-pulse rounded-2xl bg-card" />}>
              <RepairForm />
            </Suspense>
          ) : (
            <div className="mx-auto max-w-3xl">
              <ContactForm />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
