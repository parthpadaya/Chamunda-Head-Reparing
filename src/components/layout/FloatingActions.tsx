"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageCircle, Wrench } from "lucide-react";
import { WA_MESSAGES } from "@/data/business";
import { buildWaUrl, useSiteStore } from "@/store/site";

export function FloatingActions() {
  const path = usePathname();
  const phone = useSiteStore((s) => s.business.phone);
  if (path.startsWith("/admin")) return null;
  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {path !== "/repair-enquiry" && (
        <Link href="/repair-enquiry" className="group flex items-center gap-2 rounded-full border border-accent/60 bg-ink/90 px-4 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-white shadow-[0_0_30px_-8px_rgba(255,106,0,0.8)] backdrop-blur transition hover:bg-accent hover:text-ink active:scale-95">
          <Wrench size={16} className="text-accent transition group-hover:rotate-45 group-hover:text-ink" />
          <span className="hidden sm:inline">Quick Repair Enquiry</span>
          <span className="sm:hidden">Repair</span>
        </Link>
      )}
      <a href={buildWaUrl(phone, WA_MESSAGES.general)} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp" className="pulse-dot flex h-14 w-14 items-center justify-center rounded-full bg-[#1fa855] text-white shadow-lg transition hover:scale-110 active:scale-95">
        <MessageCircle size={26} />
      </a>
    </div>
  );
}
