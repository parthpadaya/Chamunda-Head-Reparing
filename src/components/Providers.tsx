"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRecent, useShop } from "@/store/shop";
import { useAuth } from "@/store/auth";
import { useNotifications } from "@/store/notifications";
import { useSiteStore } from "@/store/site";
import { NotificationToasts } from "@/components/common/NotificationToasts";
import { initPwa } from "@/lib/pwa";

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

export function Providers({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    void useShop.persist.rehydrate();
    void useRecent.persist.rehydrate();
    void useAuth.persist.rehydrate();
    void useNotifications.persist.rehydrate();
    void useSiteStore.persist.rehydrate();
    void useSiteStore.getState().syncFromServer();
    void useAuth.getState().refreshSession();
    initPwa();

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
    if (reduced || isCoarsePointer) return;

    try {
      const lenis = new Lenis({ duration: 1.1, smoothWheel: true, wheelMultiplier: 0.95 });
      window.__lenis = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (t: number) => lenis.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      return () => {
        gsap.ticker.remove(tick);
        lenis.destroy();
        window.__lenis = undefined;
      };
    } catch {
      return;
    }
  }, []);

  useEffect(() => {
    if (window.__lenis) window.__lenis.scrollTo(0, { immediate: true, force: true });
    else window.scrollTo(0, 0);
    const t = setTimeout(() => ScrollTrigger.refresh(), 400);
    return () => clearTimeout(t);
  }, [pathname]);

  return (
    <>
      <NotificationToasts />
      {children}
    </>
  );
}
