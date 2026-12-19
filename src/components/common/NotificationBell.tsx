"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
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
  X,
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

interface PanelContentProps {
  items: AppNotification[];
  readIds: string[];
  unreadCount: number;
  perm: NotificationPermission | "unsupported";
  onEnableAlerts: () => void;
  onMarkAllRead: () => void;
  onMarkRead: (id: string) => void;
  onClose: () => void;
}

function NotificationPanelContent({
  items,
  readIds,
  unreadCount,
  perm,
  onEnableAlerts,
  onMarkAllRead,
  onMarkRead,
  onClose,
}: PanelContentProps) {
  return (
    <>
      <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
        <div className="min-w-0">
          <p className="font-display text-sm font-bold uppercase tracking-wider text-white">
            Notifications
          </p>
          <p className="text-[11px] text-mute">
            {unreadCount > 0 ? `${unreadCount} unread update(s)` : "All caught up"}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {perm === "default" && (
            <button
              type="button"
              onClick={onEnableAlerts}
              className="rounded border border-accent/40 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-accent hover:bg-accent hover:text-ink"
            >
              Desktop Alerts
            </button>
          )}
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="inline-flex items-center gap-1 rounded px-1.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-silver hover:bg-white/5 hover:text-accent"
            >
              <CheckCheck size={13} /> Mark read
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close notifications"
            className="rounded-full p-1 text-silver hover:bg-white/10 hover:text-white sm:hidden"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      <div
        className="max-h-[calc(100dvh-13.5rem)] divide-y divide-line overflow-y-auto overscroll-contain sm:max-h-[380px]"
        data-lenis-prevent
      >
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
                <div className="min-w-0 flex-1 break-words">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[10px] font-semibold uppercase tracking-wider text-accent">
                      {notificationBadge(n)}
                    </span>
                    <span className="shrink-0 text-[10px] text-mute">{formatAgo(n.createdAt)}</span>
                  </div>
                  <p className="mt-0.5 text-xs font-semibold text-white">{n.title}</p>
                  <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-silver">
                    {n.message}
                  </p>
                </div>
                {isUnread && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-accent" />}
              </div>
            );

            return n.href ? (
              <Link
                key={n.id}
                href={n.href}
                onClick={() => {
                  onMarkRead(n.id);
                  onClose();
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
                onClick={() => onMarkRead(n.id)}
                className="block w-full"
              >
                {content}
              </button>
            );
          })
        )}
      </div>
    </>
  );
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
  const mobilePanelRef = useRef<HTMLDivElement>(null);

  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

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
      const target = e.target as Node;
      const inBell = containerRef.current?.contains(target);
      const inMobilePanel = mobilePanelRef.current?.contains(target);
      if (!inBell && !inMobilePanel) {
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

  const panelBody = (
    <NotificationPanelContent
      items={items}
      readIds={readIds}
      unreadCount={unreadCount}
      perm={perm}
      onEnableAlerts={() => void enableBrowserAlerts()}
      onMarkAllRead={markAllRead}
      onMarkRead={markRead}
      onClose={() => setOpen(false)}
    />
  );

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

      {/* Desktop popover anchored under the bell button */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="glow-border absolute right-0 top-full z-[70] mt-2 hidden w-96 rounded-xl bg-panel/95 shadow-2xl backdrop-blur-xl sm:block"
          >
            {panelBody}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile portal sheet mounted directly on document.body to bypass header backdrop-filter containing block */}
      {isClient &&
        createPortal(
          <AnimatePresence>
            {open && (
              <div className="sm:hidden">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16 }}
                  onClick={() => setOpen(false)}
                  aria-hidden="true"
                  className="fixed inset-0 z-[85] bg-ink/70 backdrop-blur-sm"
                />
                <motion.div
                  ref={mobilePanelRef}
                  role="dialog"
                  aria-label="Notifications"
                  initial={{ opacity: 0, y: -10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.98 }}
                  transition={{ duration: 0.18 }}
                  className="glow-border fixed inset-x-3 top-[4.5rem] z-[90] mx-auto max-w-md overflow-hidden rounded-2xl bg-panel/95 shadow-[0_24px_60px_rgba(0,0,0,0.85)] backdrop-blur-xl"
                >
                  {panelBody}
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
}
