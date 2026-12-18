"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  Bell,
  BellRing,
  CheckCheck,
  Image as ImageIcon,
  MessageSquare,
  Package,
  ShoppingBag,
  Sparkles,
  UserPlus,
  Wrench,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import type { AppNotification } from "@/lib/site-defaults";
import { useNotifications } from "@/store/notifications";

export function notificationIcon(category: AppNotification["category"]) {
  switch (category) {
    case "order":
      return ShoppingBag;
    case "enquiry":
    case "tracking":
      return Wrench;
    case "message":
      return MessageSquare;
    case "login":
      return UserPlus;
    case "product":
      return Package;
    case "service":
      return Sparkles;
    case "gallery":
      return ImageIcon;
    default:
      return BellRing;
  }
}

export function notificationBadge(n: AppNotification) {
  if (n.audience === "admin") return "Admin Alert";
  if (n.audience === "customer") return "Your Update";
  return "New on Site";
}

function formatAgo(iso: string) {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return "Just now";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function NotificationBell() {
  const items = useNotifications((s) => s.items);
  const readIds = useNotifications((s) => s.readIds);
  const markRead = useNotifications((s) => s.markRead);
  const markAllRead = useNotifications((s) => s.markAllRead);
  const syncNotifications = useNotifications((s) => s.syncNotifications);

  const [open, setOpen] = useState(false);
  const [permOverride, setPermOverride] = useState<NotificationPermission | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const clientPerm = useSyncExternalStore<NotificationPermission | "unsupported">(
    () => () => {},
    () => {
      try {
        return typeof window !== "undefined" && typeof window.Notification !== "undefined"
          ? window.Notification.permission
          : "unsupported";
      } catch {
        return "unsupported";
      }
    },
    () => "unsupported",
  );
  const perm = permOverride ?? clientPerm;

  useEffect(() => {
    if (!open) return;
    void syncNotifications();
    const onDoc = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    window.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      window.removeEventListener("keydown", onEsc);
    };
  }, [open, syncNotifications]);

  const unreadCount = items.filter((n) => !readIds.includes(n.id)).length;

  const enableBrowserAlerts = async () => {
    try {
      if (typeof window === "undefined" || typeof window.Notification === "undefined") return;
      const res = await window.Notification.requestPermission();
      setPermOverride(res);
    } catch {
      setPermOverride("denied");
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={`Notifications (${unreadCount} unread)`}
        aria-expanded={open}
        className={`relative rounded-full p-2 transition hover:bg-white/5 hover:text-accent sm:p-2.5 ${
          open ? "text-accent" : "text-silver"
        }`}
      >
        <Bell size={19} />
        <AnimatePresence mode="popLayout">
          {unreadCount > 0 && (
            <motion.span
              key={unreadCount}
              initial={{ scale: 0.4, y: -4 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.4, opacity: 0 }}
              className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-ink"
            >
              {unreadCount > 9 ? "9+" : unreadCount}
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="glow-border fixed inset-x-4 top-20 z-[70] rounded-xl bg-panel/95 shadow-2xl backdrop-blur-xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96"
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <div>
                <p className="font-display text-sm font-bold uppercase tracking-wider text-white">
                  Notifications
                </p>
                <p className="text-[11px] text-mute">
                  {unreadCount > 0 ? `${unreadCount} unread update(s)` : "All caught up"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {perm === "default" && (
                  <button
                    type="button"
                    onClick={() => void enableBrowserAlerts()}
                    className="rounded border border-accent/40 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-accent hover:bg-accent hover:text-ink"
                  >
                    Desktop Alerts
                  </button>
                )}
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-silver hover:text-accent"
                  >
                    <CheckCheck size={13} /> Mark read
                  </button>
                )}
              </div>
            </div>

            <div className="max-h-[380px] divide-y divide-line overflow-y-auto" data-lenis-prevent>
              {items.length === 0 ? (
                <div className="p-6 text-center text-xs text-mute">
                  No notifications yet. New products added by Admin and new orders/requests appear here in real time.
                </div>
              ) : (
                items.map((n) => {
                  const Icon = notificationIcon(n.category);
                  const isUnread = !readIds.includes(n.id);
                  const content = (
                    <div
                      className={`flex items-start gap-3 px-4 py-3 text-left transition hover:bg-white/5 ${
                        isUnread ? "bg-accent/[0.06]" : ""
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${
                          n.audience === "admin"
                            ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                            : "border-accent/40 bg-accent/15 text-accent"
                        }`}
                      >
                        <Icon size={15} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-accent">
                            {notificationBadge(n)}
                          </span>
                          <span className="text-[10px] text-mute">{formatAgo(n.createdAt)}</span>
                        </div>
                        <p className="mt-0.5 text-xs font-semibold text-white">{n.title}</p>
                        <p className="mt-0.5 line-clamp-2 text-[11px] text-silver">{n.message}</p>
                      </div>
                      {isUnread && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-accent" />}
                    </div>
                  );

                  return n.href ? (
                    <Link
                      key={n.id}
                      href={n.href}
                      onClick={() => {
                        markRead(n.id);
                        setOpen(false);
                        window.dispatchEvent(new CustomEvent("chr-navigate-href", { detail: n.href }));
                      }}
                      className="block"
                    >
                      {content}
                    </Link>
                  ) : (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => markRead(n.id)}
                      className="block w-full"
                    >
                      {content}
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
