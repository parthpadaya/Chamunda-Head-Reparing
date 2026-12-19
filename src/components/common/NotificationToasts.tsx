"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useAuth } from "@/store/auth";
import { useNotifications } from "@/store/notifications";
import { useSiteStore } from "@/store/site";
import { notificationIcon } from "./NotificationBell";

const CATALOG_CATEGORIES = new Set(["product", "service", "gallery", "review"]);

export function NotificationToasts() {
  const user = useAuth((s) => s.user);
  const toasts = useNotifications((s) => s.toasts);
  const syncNotifications = useNotifications((s) => s.syncNotifications);
  const dismissToast = useNotifications((s) => s.dismissToast);
  const markRead = useNotifications((s) => s.markRead);
  const syncFromServer = useSiteStore((s) => s.syncFromServer);

  // Live 5-second cross-device notification sync (works for public users, customers, and admins)
  useEffect(() => {
    const run = async () => {
      const fresh = await syncNotifications();
      if (fresh.some((n) => CATALOG_CATEGORIES.has(n.category))) {
        void syncFromServer();
      }
    };

    void run();
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") {
        void run();
      }
    }, 5000);

    return () => clearInterval(timer);
  }, [user?.mobile, user?.role, syncNotifications, syncFromServer]);

  // Auto-dismiss each toast after 6 seconds
  useEffect(() => {
    if (toasts.length === 0) return;
    const timers = toasts.map((t) =>
      setTimeout(() => {
        dismissToast(t.id);
      }, 6000),
    );
    return () => timers.forEach(clearTimeout);
  }, [toasts, dismissToast]);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-3 top-20 z-[95] flex flex-col items-end gap-2.5 sm:inset-x-auto sm:right-6 sm:top-22 sm:w-full sm:max-w-sm"
    >
      <AnimatePresence initial={false}>
        {toasts.map((t) => {
          const Icon = notificationIcon(t.category);
          return (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, x: 40, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.96 }}
              transition={{ duration: 0.22 }}
              className="glow-border pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl bg-panel/95 p-3.5 shadow-2xl backdrop-blur-xl"
            >
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-accent/40 bg-accent/15 text-accent">
                <Icon size={15} />
              </span>
              <div className="min-w-0 flex-1 break-words">
                {t.href ? (
                  <Link
                    href={t.href}
                    onClick={() => {
                      markRead(t.id);
                      dismissToast(t.id);
                      window.dispatchEvent(new CustomEvent("chr-navigate-href", { detail: t.href }));
                    }}
                    className="block"
                  >
                    <p className="text-xs font-bold uppercase tracking-wider text-accent">{t.title}</p>
                    <p className="mt-0.5 text-xs text-silver">{t.message}</p>
                  </Link>
                ) : (
                  <>
                    <p className="text-xs font-bold uppercase tracking-wider text-accent">{t.title}</p>
                    <p className="mt-0.5 text-xs text-silver">{t.message}</p>
                  </>
                )}
              </div>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => dismissToast(t.id)}
                className="rounded p-1 text-mute hover:bg-white/5 hover:text-white"
              >
                <X size={14} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
