"use client";

import { motion } from "framer-motion";
import { Award, Cog, Tags, ScanSearch, PhoneCall, MapPin } from "lucide-react";
import { SectionTitle } from "@/components/common/SectionTitle";
import { Stagger, StaggerItem } from "@/components/common/Reveal";

const items = [
  { icon: Award, title: "25+ Years Field Experience", text: "Over 25 years of hands-on experience in car and diesel engine head repair, machining, and restoration." },
  { icon: Cog, title: "Car & Diesel Specialization", text: "Focused exclusively on car and diesel cylinder heads – precision workmanship backed by decades of expertise." },
  { icon: Tags, title: "Engine Head Sales", text: "Engine heads and related components available through the shop – enquire for current availability." },
  { icon: ScanSearch, title: "Inspection-Based Solutions", text: "Recommendations follow physical inspection, so you pay attention to what the head actually needs." },
  { icon: PhoneCall, title: "Customer Enquiries", text: "Ask by phone, WhatsApp or the online form – we respond to your enquiry directly." },
  { icon: MapPin, title: "Convenient Gondal Location", text: "Right opposite the Bus Stand in Gondal, Rajkot – easy to find and reach." },
];

export function WhyChoose() {
  return (
    <section className="relative py-24 sm:py-32" aria-labelledby="why">
      <div className="mx-auto max-w-7xl px-5 sm:px-8" id="why">
        <SectionTitle eyebrow="Why Chamunda" title={["YOUR ENGINE HEAD", "DESERVES EXPERT CARE."]} />
        <Stagger className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((it, i) => (
            <StaggerItem key={it.title}>
              <motion.div whileHover={{ y: -6 }} className="glow-border group relative h-full overflow-hidden rounded-lg bg-card p-7">
                <span className="font-display absolute right-5 top-3 text-6xl font-bold text-white/[0.04]">0{i + 1}</span>
                <motion.div whileHover={{ rotate: 360 }} transition={{ duration: 0.8 }} className="flex h-14 w-14 items-center justify-center rounded-full border border-accent/50 bg-accent/10 text-accent">
                  <it.icon size={26} />
                </motion.div>
                <h3 className="font-display mt-6 text-xl font-semibold uppercase">{it.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-mute">{it.text}</p>
                <div className="absolute -bottom-10 -right-10 h-32 w-32 rounded-full bg-accent/10 blur-2xl transition-opacity group-hover:bg-accent/25" />
              </motion.div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
