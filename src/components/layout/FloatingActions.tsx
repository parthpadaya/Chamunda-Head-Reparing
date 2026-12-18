"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageCircle, Phone, Wrench } from "lucide-react";
import { WA_MESSAGES } from "@/data/business";
import { buildTelUrl, buildWaUrl, useSiteStore } from "@/store/site";

export function FloatingActions() {
  const path = usePathname();
  const phone = useSiteStore((s) => s.business.phone);
  if (path.startsWith("/admin")) return null;
  return (
    <>
      {/* Sleek Mobile Bottom Quick-Action Dock */}
      <div className="fixed inset-x-3 bottom-3 z-40 flex items-center gap-2 rounded-2xl border border-accent/35 bg-ink/90 p-1.5 shadow-[0_12px_36px_rgba(0,0,0,0.85)] backdrop-blur-xl sm:hidden">
        <a
          href={buildTelUrl(phone)}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-line bg-card py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white active:scale-95"
        >
          <Phone size={14} className="text-accent" /> Call
        </a>
        {path !== "/repair-enquiry" && (
          <Link
            href="/repair-enquiry"
            className="flex flex-[1.35] items-center justify-center gap-1.5 rounded-xl bg-accent py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-ink shadow-[0_0_20px_-6px_rgba(255,106,0,0.8)] active:scale-95"
          >
            <Wrench size={14} /> Repair Quote
          </Link>
        )}
        <a
          href={buildWaUrl(phone, WA_MESSAGES.general)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#1fa855] py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white active:scale-95"
        >
          <MessageCircle size={14} /> WhatsApp
        </a>
      </div>

      {/* Desktop Floating Action Buttons */}
      <div className="fixed bottom-6 right-6 z-40 hidden flex-col items-end gap-3 sm:flex">
        {path !== "/repair-enquiry" && (
          <Link href="/repair-enquiry" className="group flex items-center gap-2 rounded-full border border-accent/60 bg-ink/90 px-4 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-white shadow-[0_0_30px_-8px_rgba(255,106,0,0.8)] backdrop-blur transition hover:bg-accent hover:text-ink active:scale-95">
            <Wrench size={16} className="text-accent transition group-hover:rotate-45 group-hover:text-ink" />
            <span>Quick Repair Enquiry</span>
          </Link>
        )}
        <a href={buildWaUrl(phone, WA_MESSAGES.general)} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp" className="pulse-dot flex h-14 w-14 items-center justify-center rounded-full bg-[#1fa855] text-white shadow-lg transition hover:scale-110 active:scale-95">
          <MessageCircle size={26} />
        </a>
      </div>
    </>
  );
}
