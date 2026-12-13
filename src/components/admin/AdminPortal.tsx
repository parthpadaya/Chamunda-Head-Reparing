"use client";

import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  ClipboardList,
  Download,
  ExternalLink,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Package,
  RefreshCw,
  RotateCcw,
  Settings,
  ShieldCheck,
  Star,
  Upload,
  Wrench,
} from "lucide-react";
import { useAuth } from "@/store/auth";
import { useSiteStore } from "@/store/site";
import { AdminGate } from "./AdminGate";
import { AdminProductsTab } from "./AdminProductsTab";
import { AdminEnquiriesTab } from "./AdminEnquiriesTab";
import { AdminContentTab } from "./AdminContentTab";
import { Button } from "@/components/common/Button";

type TabId = "overview" | "products" | "enquiries" | "services" | "gallery" | "reviews" | "settings";

const TABS: { id: TabId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "products", label: "Products", icon: Package },
  { id: "enquiries", label: "Orders, Enquiries & Tracking", icon: ClipboardList },
  { id: "services", label: "Services", icon: Wrench },
  { id: "gallery", label: "Our Work", icon: ImageIcon },
  { id: "reviews", label: "Reviews", icon: Star },
  { id: "settings", label: "Hero & Business", icon: Settings },
];

export function AdminPortal() {
  const user = useAuth((s) => s.user);
  const authHydrated = useAuth((s) => s.hydrated);
  const logout = useAuth((s) => s.logout);

  const products = useSiteStore((s) => s.products);
  const services = useSiteStore((s) => s.services);
  const gallery = useSiteStore((s) => s.gallery);
  const reviews = useSiteStore((s) => s.reviews);
  const tracking = useSiteStore((s) => s.tracking);
  const enquiries = useSiteStore((s) => s.enquiries);
  const messages = useSiteStore((s) => s.messages);
  const orders = useSiteStore((s) => s.orders);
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
  const importRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user?.role === "admin") {
      void syncAdminFromServer();
    }
  }, [user?.role, syncAdminFromServer]);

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
    <div className="mx-auto max-w-7xl px-5 pb-20 pt-28 sm:px-8">
      {/* Header Bar */}
      <div className="glow-border mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-card p-6">
        <div>
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-accent">
            <span className="inline-flex items-center gap-1.5"><ShieldCheck size={15} /> Admin Control Center</span>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] text-emerald-300">
              <CheckCircle2 size={11} /> {syncing ? "Syncing…" : "Live Server Sync"}
            </span>
          </div>
          <h1 className="font-display mt-1 text-3xl font-bold uppercase sm:text-4xl">
            {business.name} — Site Manager
          </h1>
          <p className="mt-1 text-xs text-mute">
            Signed in as {user.name} · All edits persist on the server for every visitor.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              void syncAdminFromServer();
              setNotice("Synced latest orders, enquiries & data from server.");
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
      <nav aria-label="Admin sections" className="mb-8 flex flex-wrap gap-2">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] transition ${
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
            </button>
          );
        })}
      </nav>

      {/* Active Tab Content */}
      {tab === "overview" && (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <button type="button" onClick={() => setTab("products")} className="glow-border rounded-xl bg-card p-6 text-left transition hover:-translate-y-1">
              <p className="text-xs uppercase tracking-widest text-mute">Products</p>
              <p className="font-display mt-2 text-4xl font-bold text-white">{products.length}</p>
              <p className="mt-1 text-xs text-emerald-400">{inStockCount} in stock</p>
            </button>
            <button type="button" onClick={() => setTab("enquiries")} className="glow-border rounded-xl bg-card p-6 text-left transition hover:-translate-y-1">
              <p className="text-xs uppercase tracking-widest text-mute">Orders &amp; Enquiries</p>
              <p className="font-display mt-2 text-4xl font-bold text-accent">{orders.length + enquiries.length + messages.length}</p>
              <p className="mt-1 text-xs text-silver">{newInboxCount} new items</p>
            </button>
            <button type="button" onClick={() => setTab("enquiries")} className="glow-border rounded-xl bg-card p-6 text-left transition hover:-translate-y-1">
              <p className="text-xs uppercase tracking-widest text-mute">Active Tracking Jobs</p>
              <p className="font-display mt-2 text-4xl font-bold text-white">{tracking.length}</p>
              <p className="mt-1 text-xs text-silver">Live on /repair-tracking</p>
            </button>
            <button type="button" onClick={() => setTab("services")} className="glow-border rounded-xl bg-card p-6 text-left transition hover:-translate-y-1">
              <p className="text-xs uppercase tracking-widest text-mute">Services / Gallery / Reviews</p>
              <p className="font-display mt-2 text-4xl font-bold text-white">{services.length} / {gallery.length} / {reviews.length}</p>
              <p className="mt-1 text-xs text-silver">Live CMS content</p>
            </button>
          </div>

          <div className="glow-border rounded-xl bg-panel p-6">
            <h2 className="font-display text-2xl font-bold uppercase">Quick Controls</h2>
            <p className="mt-2 max-w-2xl text-sm text-mute">
              Manage customer orders from /cart, repair quote enquiries, live repair tracking stages, products, services, gallery items, reviews, and workshop contact details—all synced via server APIs.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button size="sm" onClick={() => setTab("products")}>Manage Products</Button>
              <Button size="sm" variant="secondary" onClick={() => setTab("enquiries")}>Orders, Enquiries &amp; Tracking</Button>
              <Button size="sm" variant="secondary" onClick={() => setTab("settings")}>Edit Hero &amp; Workshop Info</Button>
            </div>
          </div>
        </div>
      )}

      {tab === "products" && <AdminProductsTab />}
      {tab === "enquiries" && <AdminEnquiriesTab />}
      {tab === "services" && <AdminContentTab section="services" />}
      {tab === "gallery" && <AdminContentTab section="gallery" />}
      {tab === "reviews" && <AdminContentTab section="reviews" />}
      {tab === "settings" && <AdminContentTab section="settings" />}
    </div>
  );
}
