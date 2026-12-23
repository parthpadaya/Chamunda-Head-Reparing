"use client";

import Link from "next/link";
import { Globe, AtSign, Video, Phone, MapPin, MessageCircle } from "lucide-react";
import { Logo } from "@/components/common/Logo";
import { InstallAppButton } from "@/components/pwa/InstallAppButton";
import { WA_MESSAGES } from "@/data/business";
import { buildTelUrl, buildWaUrl, useSiteStore } from "@/store/site";

const cats = [
  ["Car Engine Heads", "/products?category=car"],
  ["Diesel Engine Heads", "/products?category=diesel"],
  ["New Engine Heads", "/products?condition=New"],
  ["Reconditioned Engine Heads", "/products?condition=Reconditioned"],
  ["Valves", "/products?q=valve"],
  ["Other Engine Components", "/products?type=other"],
];
const quick = [
  ["Home", "/"], ["About", "/about"], ["Our Work", "/our-work"], ["Workshop", "/workshop"], ["Repair Enquiry", "/repair-enquiry"], ["Repair Tracking", "/repair-tracking"], ["Login / Account", "/login"], ["Admin Panel", "/admin"], ["Contact", "/contact"],
];

export function Footer() {
  const business = useSiteStore((s) => s.business);
  const services = useSiteStore((s) => s.services);
  const mapDirections = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(business.mapQuery)}`;

  return (
    <footer className="metal-bg relative z-10 mt-16 overflow-hidden border-t border-line sm:mt-24">
      <div className="grid-lines-fine absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="streak top-0" aria-hidden="true" />
      <div className="relative mx-auto max-w-7xl px-5 pb-24 pt-12 sm:px-8 sm:py-16">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-mute">
              {business.support} Car and diesel engine head repair, reconditioning, restoration and sales from Gondal, Rajkot.
            </p>
            <p className="font-display mt-5 text-sm tracking-[0.2em] text-accent">{business.tagline}</p>
            <InstallAppButton variant="footer" />
            <div className="mt-6 flex gap-3">
              {[Globe, AtSign, Video].map((I, i) => (
                <span key={i} title="Social link coming soon" aria-label="Social media placeholder" className="flex h-10 w-10 cursor-not-allowed items-center justify-center rounded-full border border-line text-mute">
                  <I size={16} />
                </span>
              ))}
            </div>
          </div>
          <div>
            <h3 className="font-display mb-5 text-sm uppercase tracking-[0.25em] text-white">Services</h3>
            <ul className="space-y-2.5 text-sm text-mute">
              {services.map((s) => (
                <li key={s.slug}><Link className="transition hover:text-accent" href={`/services/${s.slug}`}>{s.title}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-display mb-5 text-sm uppercase tracking-[0.25em] text-white">Products</h3>
            <ul className="space-y-2.5 text-sm text-mute">
              {cats.map(([l, h]) => (
                <li key={l}><Link className="transition hover:text-accent" href={h}>{l}</Link></li>
              ))}
            </ul>
            <h3 className="font-display mb-4 mt-8 text-sm uppercase tracking-[0.25em] text-white">Navigate</h3>
            <ul className="grid grid-cols-2 gap-2.5 text-sm text-mute">
              {quick.map(([l, h]) => (
                <li key={l}><Link className="transition hover:text-accent" href={h}>{l}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-display mb-5 text-sm uppercase tracking-[0.25em] text-white">Visit / Call</h3>
            <ul className="space-y-4 text-sm text-mute">
              <li className="flex gap-3"><MapPin size={18} className="mt-0.5 shrink-0 text-accent" /><a href={mapDirections} target="_blank" rel="noopener noreferrer" className="hover:text-white">{business.address}</a></li>
              <li className="flex gap-3"><Phone size={18} className="shrink-0 text-accent" /><a href={buildTelUrl(business.phone)} className="hover:text-white">{business.phone}</a></li>
              <li className="flex gap-3"><MessageCircle size={18} className="shrink-0 text-[#25d366]" /><a href={buildWaUrl(business.phone, WA_MESSAGES.general)} target="_blank" rel="noopener noreferrer" className="hover:text-white">WhatsApp: {business.phone}</a></li>
            </ul>
          </div>
        </div>
        <div className="mt-14 flex flex-col gap-2 border-t border-line pt-6 text-xs text-mute sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} {business.name}. All rights reserved.</p>
          <p>Frontend demo: sample products, tracking records and reviews are placeholders managed locally in Admin.</p>
        </div>
      </div>
    </footer>
  );
}
