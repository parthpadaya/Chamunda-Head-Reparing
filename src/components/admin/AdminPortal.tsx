"use client";

import { useEffect, useRef, useState } from "react";
import {
  BellRing,
  ClipboardList,
  Database,
  Download,
  ExternalLink,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Package,
  Radio,
  RefreshCw,
  RotateCcw,
  Settings,
  ShieldCheck,
  Star,
  Upload,
  Users,
  Wrench,
} from "lucide-react";
import { useAuth } from "@/store/auth";
import { useNotifications } from "@/store/notifications";
import { useSiteStore } from "@/store/site";
import { AdminGate } from "./AdminGate";
import { AdminProductsTab } from "./AdminProductsTab";
import { AdminEnquiriesTab } from "./AdminEnquiriesTab";
import { AdminUsersTab } from "./AdminUsersTab";
import { AdminContentTab } from "./AdminContentTab";
import { Button } from "@/components/common/Button";

type TabId =
  | "overview"
  | "products"
  | "enquiries"
  | "users"
  | "services"
  | "gallery"
  | "reviews"
  | "settings";

const TABS: { id: TabId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "products", label: "Products", icon: Package },
  { id: "enquiries", label: "Orders, Enquiries & Tracking", icon: ClipboardList },
  { id: "users", label: "Users & Logins", icon: Users },
  { id: "services", label: "Services", icon: Wrench },
  { id: "gallery", label: "Our Work", icon: ImageIcon },
  { id: "reviews", label: "Reviews", icon: Star },
  { id: "settings", label: "Hero & Business", icon: Settings },
];

export function AdminPortal() {
  const user = useAuth((s) => s.user);
  const authHydrated = useAuth((s) => s.hydrated);
  const logout = useAuth((s) => s.logout);
  const refreshSession = useAuth((s) => s.refreshSession);

  const products = useSiteStore((s) => s.products);
  const services = useSiteStore((s) => s.services);
  const gallery = useSiteStore((s) => s.gallery);
  const reviews = useSiteStore((s) => s.reviews);
  const tracking = useSiteStore((s) => s.tracking);
  const enquiries = useSiteStore((s) => s.enquiries);
  const messages = useSiteStore((s) => s.messages);
  const orders = useSiteStore((s) => s.orders);
  const users = useSiteStore((s) => s.users);
  const loginEvents = useSiteStore((s) => s.loginEvents);
  const dbConnected = useSiteStore((s) => s.dbConnected);
  const beforeAfter = useSiteStore((s) => s.beforeAfter);
  const business = useSiteStore((s) => s.business);
  const hero = useSiteStore((s) => s.hero);
  const syncing = useSiteStore((s) => s.syncing);
  const syncError = useSiteStore((s) => s.syncError);
  const syncAdminFromServer = useSiteStore((s) => s.syncAdminFromServer);
  const importSnapshot = useSiteStore((s) => s.importSnapshot);
  const resetAll = useSiteStore((s) => s.resetAll);

  const [tab, setTab] = useState<TabId>("overview");
  const [notice, setNotice] = useState("");
  const [liveAlert, setLiveAlert] = useState("");
  const importRef = useRef<HTMLInputElement>(null);
  const prevCountsRef = useRef<{ orders: number; enquiries: number; logins: number } | null>(null);

  // Verify cookie session with server on mount and honor ?tab= navigation from notifications
  useEffect(() => {
    void refreshSession();
    const applyFromSearch = (searchStr: string) => {
      const qTab = new URLSearchParams(searchStr).get("tab") as TabId | null;
      if (qTab && TABS.some((t) => t.id === qTab)) {
        setTab(qTab);
      }
    };
    applyFromSearch(window.location.search);
    const onNav = (e: Event) => {
      const href = (e as CustomEvent<string>).detail;
      if (typeof href === "string" && href.startsWith("/admin?")) {
        applyFromSearch(href.slice("/admin".length));
      }
    };
    window.addEventListener("chr-navigate-href", onNav);
    return () => window.removeEventListener("chr-navigate-href", onNav);
  }, [refreshSession]);

  // Real-time sync: SSE stream + 3-second polling fallback for multi-instance serverless
  useEffect(() => {
    if (user?.role !== "admin") return;

    const runSync = async () => {
      const status = await syncAdminFromServer();
      if (status === "unauthorized") {
        await logout();
      }
    };

    void runSync();

    let es: EventSource | null = null;
    try {
      es = new EventSource("/api/admin/events");
      es.addEventListener("update", (event) => {
        try {
          const payload = JSON.parse((event as MessageEvent).data) as { summary?: string };
          if (payload.summary) {
            setLiveAlert(payload.summary);
          }
        } catch {
          // Ignore malformed event
        }
        void runSync();
        void useNotifications.getState().syncNotifications();
      });
    } catch {
      // EventSource unsupported
    }

    const poll = setInterval(() => {
      if (document.visibilityState === "visible") {
        void runSync();
      }
    }, 3000);

    return () => {
      clearInterval(poll);
      es?.close();
    };
  }, [user?.role, syncAdminFromServer, logout]);

  // Detect new cross-device orders, enquiries, or logins during polling
  useEffect(() => {
    const cur = {
      orders: orders.length,
      enquiries: enquiries.length,
      logins: loginEvents.length,
    };
    const prev = prevCountsRef.current;
    if (prev) {
      if (cur.orders > prev.orders && orders[0]) {
        setLiveAlert(`New purchase order ${orders[0].reference} from ${orders[0].name}`);
      } else if (cur.enquiries > prev.enquiries && enquiries[0]) {
        setLiveAlert(`New repair enquiry ${enquiries[0].reference} from ${enquiries[0].name}`);
      } else if (cur.logins > prev.logins && loginEvents[0]) {
        const ev = loginEvents[0];
        setLiveAlert(`${ev.eventType === "register" ? "New customer registered" : "User logged in"}: ${ev.name} (+91 ${ev.mobile})`);
      }
    }
    prevCountsRef.current = cur;
  }, [orders, enquiries, loginEvents]);

  if (!authHydrated) {
    return (
      <div className="mx-auto max-w-7xl px-5 py-36 sm:px-8">
        <div className="h-72 animate-pulse rounded-2xl bg-card" />
      </div>
    );
  }

  if (user?.role !== "admin") {
    return <AdminGate />;
  }

  const exportBackup = () => {
    const data = JSON.stringify(
      { products, services, gallery, beforeAfter, reviews, tracking, enquiries, messages, orders, business, hero },
      null,
      2,
    );
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `chamunda-site-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice("Backup JSON exported.");
  };

  const handleImport = async (files: FileList | null) => {
    const f = files?.[0];
    if (!f) return;
    const text = await f.text();
    const res = importSnapshot(text);
    setNotice(res.ok ? "Site data imported and synced to server." : res.error ?? "Import failed.");
    if (importRef.current) importRef.current.value = "";
  };

  const inStockCount = products.filter((p) => p.availability === "in-stock").length;
  const newInboxCount =
    orders.filter((o) => o.status === "new").length +
    enquiries.filter((e) => e.status === "new").length +
    messages.filter((m) => m.status === "new").length;

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-24 sm:px-8 sm:pb-20 sm:pt-28">
      {/* Header Bar */}
      <div className="glow-border mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-card p-4 sm:p-6">
        <div>
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.22em] text-accent">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck size={15} /> Admin Control Center
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] text-emerald-300">
              <Radio size={11} className="animate-pulse" /> {syncing ? "Syncing…" : "LIVE · 3s Auto-Sync"}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] ${
                dbConnected
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                  : "border-amber-500/40 bg-amber-500/10 text-amber-200"
              }`}
            >
              <Database size={11} />
              {dbConnected ? "PostgreSQL Connected" : "Local File Storage"}
            </span>
          </div>
          <h1 className="font-display mt-1 text-3xl font-bold uppercase sm:text-4xl">
            {business.name} — Site Manager
          </h1>
          <p className="mt-1 text-xs text-mute">
            Signed in as {user.name} · Orders, enquiries &amp; user logins update automatically across devices.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              void syncAdminFromServer();
              setNotice("Synced latest orders, enquiries & logins from server.");
            }}
          >
            <RefreshCw size={14} /> Refresh
          </Button>
          <Button href="/" variant="secondary" size="sm">
            <ExternalLink size={14} /> View Live Site
          </Button>
          <Button variant="secondary" size="sm" onClick={exportBackup}>
            <Download size={14} /> Export JSON
          </Button>
          <Button variant="secondary" size="sm" onClick={() => importRef.current?.click()}>
            <Upload size={14} /> Import JSON
          </Button>
          <input ref={importRef} type="file" accept="application/json" hidden onChange={(e) => void handleImport(e.target.files)} />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              resetAll();
              setNotice("All site data reset to defaults.");
            }}
          >
            <RotateCcw size={14} /> Reset
          </Button>
          <Button variant="secondary" size="sm" onClick={() => void logout()}>
            <LogOut size={14} /> Sign Out
          </Button>
        </div>
      </div>

      {!dbConnected && (
        <div className="mb-6 rounded-md border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
          <strong>Database Note:</strong> Currently running on local file storage. On Vercel, attach a PostgreSQL database (<code>DATABASE_URL</code> in Environment Variables) so purchases and logins from different devices share one permanent cloud database.
        </div>
      )}

      {liveAlert && (
        <div className="mb-6 flex items-center justify-between gap-3 rounded-md border border-emerald-500/50 bg-emerald-500/15 px-4 py-3 text-sm text-emerald-200" role="status">
          <span className="inline-flex items-center gap-2">
            <BellRing size={16} className="shrink-0 text-emerald-300" />
            <strong>Real-Time Update:</strong> {liveAlert}
          </span>
          <button type="button" onClick={() => setLiveAlert("")} className="text-xs uppercase underline">Dismiss</button>
        </div>
      )}

      {syncError && (
        <div role="alert" className="mb-6 rounded-md border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {syncError}
        </div>
      )}

      {notice && (
        <div className="mb-6 flex items-center justify-between rounded-md border border-accent/40 bg-accent/10 px-4 py-3 text-sm text-accent2">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice("")} className="text-xs uppercase underline">Dismiss</button>
        </div>
      )}

      {/* Navigation Tabs */}
      <nav aria-label="Admin sections" className="mb-8 flex flex-nowrap gap-2 overflow-x-auto pb-2 sm:flex-wrap sm:overflow-visible sm:pb-0">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] transition ${
                active
                  ? "border-accent bg-accent text-ink"
                  : "border-line bg-card text-silver hover:border-accent"
              }`}
            >
              <Icon size={14} />
              {t.label}
              {t.id === "enquiries" && newInboxCount > 0 && (
                <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${active ? "bg-ink text-accent" : "bg-accent text-ink"}`}>
                  {newInboxCount}
                </span>
              )}
              {t.id === "users" && loginEvents.length > 0 && (
                <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${active ? "bg-ink text-accent" : "bg-white/15 text-white"}`}>
                  {loginEvents.length}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Active Tab Content */}
      {tab === "overview" && (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <button type="button" onClick={() => setTab("enquiries")} className="glow-border rounded-xl bg-card p-6 text-left transition hover:-translate-y-1">
              <p className="text-xs uppercase tracking-widest text-mute">Purchase Orders</p>
              <p className="font-display mt-2 text-4xl font-bold text-accent">{orders.length}</p>
              <p className="mt-1 text-xs text-silver">{orders.filter((o) => o.status === "new").length} new orders</p>
            </button>
            <button type="button" onClick={() => setTab("users")} className="glow-border rounded-xl bg-card p-6 text-left transition hover:-translate-y-1">
              <p className="text-xs uppercase tracking-widest text-mute">Users &amp; Logins</p>
              <p className="font-display mt-2 text-4xl font-bold text-white">{users.length}</p>
              <p className="mt-1 text-xs text-emerald-400">{loginEvents.length} login events</p>
            </button>
            <button type="button" onClick={() => setTab("enquiries")} className="glow-border rounded-xl bg-card p-6 text-left transition hover:-translate-y-1">
              <p className="text-xs uppercase tracking-widest text-mute">Enquiries &amp; Tracking</p>
              <p className="font-display mt-2 text-4xl font-bold text-white">{enquiries.length} / {tracking.length}</p>
              <p className="mt-1 text-xs text-silver">{messages.length} contact messages</p>
            </button>
            <button type="button" onClick={() => setTab("products")} className="glow-border rounded-xl bg-card p-6 text-left transition hover:-translate-y-1">
              <p className="text-xs uppercase tracking-widest text-mute">Products / Services / Gallery</p>
              <p className="font-display mt-2 text-4xl font-bold text-white">{products.length} / {services.length} / {gallery.length}</p>
              <p className="mt-1 text-xs text-silver">{inStockCount} heads in stock · {reviews.length} reviews</p>
            </button>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="glow-border rounded-xl bg-panel p-6">
              <h2 className="font-display text-2xl font-bold uppercase">Latest Orders &amp; Enquiries</h2>
              {orders.length === 0 && enquiries.length === 0 ? (
                <p className="mt-3 text-sm text-mute">Waiting for purchases or repair enquiries from customer devices.</p>
              ) : (
                <ul className="mt-4 space-y-3 text-sm">
                  {orders.slice(0, 3).map((o) => (
                    <li key={o.id} className="flex items-center justify-between rounded-lg border border-line bg-card px-4 py-3">
                      <span><strong className="text-accent">{o.reference}</strong> · {o.name} ({o.items.length} items)</span>
                      <span className="text-xs uppercase text-silver">{o.status}</span>
                    </li>
                  ))}
                  {enquiries.slice(0, 3).map((e) => (
                    <li key={e.id} className="flex items-center justify-between rounded-lg border border-line bg-card px-4 py-3">
                      <span><strong className="text-accent">{e.reference}</strong> · {e.brand} {e.model}</span>
                      <span className="text-xs uppercase text-silver">{e.status}</span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-5">
                <Button size="sm" onClick={() => setTab("enquiries")}>Open All Orders &amp; Enquiries</Button>
              </div>
            </div>

            <div className="glow-border rounded-xl bg-panel p-6">
              <h2 className="font-display text-2xl font-bold uppercase">Latest User Logins</h2>
              {loginEvents.length === 0 ? (
                <p className="mt-3 text-sm text-mute">No user logins recorded yet.</p>
              ) : (
                <ul className="mt-4 space-y-3 text-sm">
                  {loginEvents.slice(0, 4).map((ev) => (
                    <li key={ev.id} className="flex items-center justify-between rounded-lg border border-line bg-card px-4 py-3">
                      <span>
                        <strong className="text-white">{ev.name}</strong>{" "}
                        <span className="text-xs text-mute">(+91 {ev.mobile})</span>
                      </span>
                      <span className="text-xs text-accent">{ev.eventType === "register" ? "Signup" : "Login"} · {ev.device}</span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-5">
                <Button size="sm" variant="secondary" onClick={() => setTab("users")}>Open Users &amp; Logins</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "products" && <AdminProductsTab />}
      {tab === "enquiries" && <AdminEnquiriesTab />}
      {tab === "users" && <AdminUsersTab />}
      {tab === "services" && <AdminContentTab section="services" />}
      {tab === "gallery" && <AdminContentTab section="gallery" />}
      {tab === "reviews" && <AdminContentTab section="reviews" />}
      {tab === "settings" && <AdminContentTab section="settings" />}
    </div>
  );
}
