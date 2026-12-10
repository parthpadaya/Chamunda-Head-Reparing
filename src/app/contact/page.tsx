import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/common/PageHero";
import { VisitSection } from "@/components/home/VisitSection";
import { ContactForm } from "@/components/forms/ContactForm";
import { Button } from "@/components/common/Button";
import { WA_MESSAGES, waLink } from "@/data/business";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Contact Chamunda Head Reparing – Opposite Bus Stand, Gondal, Rajkot, Gujarat. Phone and WhatsApp 9825035374.",
};

export default function ContactPage() {
  return (
    <>
      <PageHero eyebrow="Contact" title={["VISIT CHAMUNDA", "HEAD REPARING."]} text="Call, WhatsApp or visit the shop opposite the Bus Stand in Gondal." crumbs={[{ label: "Contact" }]} />
      <VisitSection heading={false} />
      <section className="mx-auto grid max-w-7xl gap-8 px-5 pb-20 sm:px-8 lg:grid-cols-2">
        <ContactForm />
        <div className="glow-border flex flex-col justify-center rounded-xl bg-card p-8">
          <h3 className="font-display text-2xl font-bold uppercase">Quick WhatsApp messages</h3>
          <p className="mt-2 text-sm text-mute">Open WhatsApp with a prefilled message.</p>
          <div className="mt-6 flex flex-col gap-3">
            <Button href={waLink(WA_MESSAGES.repair)} variant="whatsapp">Repair Enquiry</Button>
            <Button href={waLink(WA_MESSAGES.product)} variant="whatsapp">Product Enquiry</Button>
            <Button href={waLink(WA_MESSAGES.general)} variant="whatsapp">General Contact</Button>
          </div>
          <p className="mt-6 text-sm text-mute">Prefer a detailed quote? Use the <Link href="/repair-enquiry" className="text-accent underline">repair enquiry form</Link>.</p>
        </div>
      </section>
    </>
  );
}
