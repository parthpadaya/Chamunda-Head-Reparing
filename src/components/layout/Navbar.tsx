"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Heart, MessageCircle, Search, Shield, ShoppingCart, User, UserCheck, X, Menu, ArrowRight } from "lucide-react";
import { Logo } from "@/components/common/Logo";
import { NotificationBell } from "@/components/common/NotificationBell";
import { InstallAppButton } from "@/components/pwa/InstallAppButton";
import { Button } from "@/components/common/Button";
import { NAV, WA_MESSAGES } from "@/data/business";
import { searchProducts } from "@/data/products";
import { useShop } from "@/store/shop";
import { useAuth } from "@/store/auth";
import { buildWaUrl, useSiteStore } from "@/store/site";

export function Navbar() {
  const path = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [openAtPath, setOpenAtPath] = useState<string | null>(null);
  const [dropAtPath, setDropAtPath] = useState<{ label: string; path: string } | null>(null);
  const [searchAtPath, setSearchAtPath] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const count = useShop((s) => s.cart.reduce((n, l) => n + l.qty, 0));
  const wishCount = useShop((s) => s.wishlist.length);
  const user = useAuth((s) => s.user);
  const products = useSiteStore((s) => s.products);
  const phone = useSiteStore((s) => s.business.phone);

  const open = openAtPath === path;
  const searchOpen = searchAtPath === path;
  const drop = dropAtPath?.path === path ? dropAtPath.label : null;
  const setOpen = (next: boolean | ((prev: boolean) => boolean)) => {
    const val = typeof next === "function" ? next(open) : next;
    setOpenAtPath(val ? path : null);
  };
  const setSearchOpen = (val: boolean) => setSearchAtPath(val ? path : null);
  const setDrop = (label: string | null) => setDropAtPath(label ? { label, path } : null);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    const lock = open || searchOpen;
    document.documentElement.classList.toggle("lenis-stopped", lock);
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenAtPath(null);
        setSearchAtPath(null);
      }
    };
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("keydown", esc);
      document.documentElement.classList.remove("lenis-stopped");
    };
  }, [open, searchOpen]);

  const results = useMemo(() => (q.trim() ? searchProducts(q, products).slice(0, 6) : []), [q, products]);
  const isActive = (href: string) => (href === "/" ? path === "/" : path.startsWith(href.split("?")[0]));

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    setSearchOpen(false);
    router.push(`/products?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-50 border-b backdrop-blur-xl transition-all duration-500 ${scrolled || open ? "border-line bg-ink/95 shadow-[0_8px_30px_rgba(0,0,0,0.6)]" : "border-line/40 bg-ink/80"}`}>
        <div className={`mx-auto flex max-w-[1500px] items-center justify-between gap-2 px-3 transition-all duration-500 sm:gap-4 sm:px-8 ${scrolled ? "h-16 sm:h-[68px]" : "h-16 sm:h-20"}`}>
          <Logo />

          <nav aria-label="Primary" className="hidden items-center gap-0.5 lg:flex xl:gap-1">
            {NAV.map((item) => {
              const children = "children" in item ? item.children : null;
              return (
                <div key={item.label} className="relative" onMouseEnter={() => children && setDrop(item.label)} onMouseLeave={() => setDrop(null)}>
                  <Link href={item.href} className={`relative flex items-center gap-1 px-2.5 py-2 text-[12px] font-semibold uppercase tracking-[0.14em] transition-colors xl:px-4 xl:text-[13px] xl:tracking-[0.16em] ${isActive(item.href) ? "text-white" : "text-silver hover:text-white"}`} aria-haspopup={children ? "true" : undefined} aria-expanded={children ? drop === item.label : undefined}>
                    {item.label}
                    {children && <ChevronDown size={13} className={`transition-transform ${drop === item.label ? "rotate-180" : ""}`} />}
                    {isActive(item.href) && <motion.span layoutId="nav-underline" className="absolute inset-x-4 -bottom-0.5 h-[2px] bg-accent shadow-[0_0_10px_#ff6a00]" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                  </Link>
                  <AnimatePresence>
                    {children && drop === item.label && (
                      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.2 }} className="absolute left-0 top-full w-60 pt-2">
                        <div className="glow-border rounded-md bg-panel/95 p-2 shadow-2xl backdrop-blur-xl">
                          {children.map((c) => (
                            <Link key={c.label} href={c.href} className="group flex items-center justify-between rounded px-3 py-2.5 text-sm text-silver transition hover:bg-white/5 hover:text-accent">
                              {c.label}
                              <ArrowRight size={14} className="opacity-0 transition group-hover:opacity-100" />
                            </Link>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </nav>

          <div className="flex items-center gap-0.5 sm:gap-2">
            <button onClick={() => setSearchOpen(true)} aria-label="Search products" className="rounded-full p-2 text-silver transition hover:bg-white/5 hover:text-accent sm:p-2.5">
              <Search size={18} />
            </button>
            <Link href="/wishlist" aria-label={`Wishlist (${wishCount})`} className="relative hidden rounded-full p-2.5 text-silver transition hover:bg-white/5 hover:text-accent sm:block">
              <Heart size={19} />
              {wishCount > 0 && <span className="absolute right-0.5 top-0.5 h-2 w-2 rounded-full bg-accent" />}
            </Link>
            <Link href="/cart" aria-label={`Shopping cart, ${count} items`} className="relative rounded-full p-2 text-silver transition hover:bg-white/5 hover:text-accent sm:p-2.5">
              <ShoppingCart size={18} />
              <AnimatePresence mode="popLayout">
                {count > 0 && (
                  <motion.span key={count} initial={{ scale: 0.3, y: -6 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.3, opacity: 0 }} transition={{ type: "spring", stiffness: 500, damping: 18 }} className="absolute -right-0.5 -top-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-ink">
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
            <NotificationBell />
            {user?.role === "admin" && (
              <Link href="/admin" aria-label="Admin panel" title="Admin Control Panel" className={`relative hidden rounded-full p-2.5 transition hover:bg-white/5 hover:text-accent sm:block ${isActive("/admin") ? "text-accent" : "text-silver"}`}>
                <Shield size={19} />
              </Link>
            )}
            <Link href="/login" aria-label={user ? `Account (${user.name})` : "Customer login"} title={user ? `Signed in as ${user.name}` : "Login / Account"} className={`relative rounded-full p-2 transition hover:bg-white/5 hover:text-accent sm:p-2.5 ${isActive("/login") || user ? "text-accent" : "text-silver"}`}>
              {user ? <UserCheck size={18} /> : <User size={18} />}
            </Link>
            <a href={buildWaUrl(phone, WA_MESSAGES.general)} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp enquiry" className="hidden rounded-full p-2.5 text-[#25d366] transition hover:bg-white/5 md:block">
              <MessageCircle size={19} />
            </a>
            <div className="hidden sm:block">
              <InstallAppButton variant="nav-icon" />
            </div>
            <div className="ml-2 hidden lg:block">
              <Button href="/repair-enquiry" size="sm">Get Repair Quote</Button>
            </div>
            <button onClick={() => setOpen((v) => !v)} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} className="rounded-full p-2 text-white lg:hidden">
              {open ? <X size={23} /> : <Menu size={23} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div initial={{ clipPath: "circle(0% at 95% 4%)" }} animate={{ clipPath: "circle(150% at 95% 4%)" }} exit={{ clipPath: "circle(0% at 95% 4%)" }} transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }} className="fixed inset-0 z-40 overflow-y-auto bg-ink pt-24 lg:hidden" data-lenis-prevent>
            <div className="grid-lines absolute inset-0 opacity-50" />
            <nav aria-label="Mobile" className="relative mx-auto flex max-w-xl flex-col px-6 pb-28">
              <div className="mb-4 flex items-center justify-between rounded-lg border border-accent/35 bg-card/80 px-4 py-2.5">
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent2">25+ Years Experience</span>
                <span className="text-[11px] text-silver">{user ? `Hi, ${user.name}` : "Gondal, Rajkot"}</span>
              </div>
              {[...NAV.map((n) => ({ label: n.label, href: n.href })), ...(user?.role === "admin" ? [{ label: "Admin Panel", href: "/admin" }] : []), { label: user ? "Account" : "Login", href: "/login" }, { label: "Wishlist", href: "/wishlist" }, { label: "Repair Tracking", href: "/repair-tracking" }, { label: "Workshop", href: "/workshop" }].map((n, i) => (
                <motion.div key={n.label} initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 + i * 0.05 }}>
                  <Link href={n.href} className={`font-display flex items-center justify-between border-b border-line py-3.5 text-2xl font-bold uppercase sm:py-4 sm:text-3xl ${isActive(n.href) ? "text-accent" : "text-white"}`}>
                    {n.label}
                    <ArrowRight size={19} className="text-mute" />
                  </Link>
                </motion.div>
              ))}
              <div className="mt-8 flex flex-col gap-3">
                <InstallAppButton variant="menu" onInstalledOrAction={() => setOpen(false)} />
                <Button href="/repair-enquiry" size="lg">Get Repair Quote</Button>
                <Button href={buildWaUrl(phone, WA_MESSAGES.general)} variant="whatsapp" size="lg">WhatsApp Enquiry</Button>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search overlay */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] bg-ink/95 px-4 pt-24 backdrop-blur-xl sm:pt-32" role="dialog" aria-modal="true" aria-label="Search products" data-lenis-prevent>
            <button onClick={() => setSearchOpen(false)} aria-label="Close search" className="absolute right-5 top-5 rounded-full p-3 text-white hover:text-accent">
              <X size={28} />
            </button>
            <div className="mx-auto max-w-2xl">
              <form onSubmit={submitSearch}>
                <label htmlFor="site-search" className="sr-only">Search</label>
                <div className="flex items-center gap-3 border-b-2 border-accent pb-3">
                  <Search className="text-accent" />
                  <input id="site-search" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Product, engine code, brand, model, part number…" className="w-full bg-transparent text-xl text-white outline-none placeholder:text-mute/60 sm:text-2xl" />
                </div>
              </form>
              <div className="mt-6 space-y-2">
                {q.trim() && results.length === 0 && <p className="text-mute">No sample products match “{q}”. Try a different term or <Link href="/contact" className="text-accent underline">contact the shop</Link>.</p>}
                {results.map((p) => (
                  <Link key={p.id} href={`/products/${p.slug}`} className="flex items-center gap-4 rounded-md border border-line bg-card p-3 transition hover:border-accent">
                    <Image src={p.images[0]} alt="" width={64} height={64} className="h-16 w-16 rounded object-cover" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{p.name}</span>
                      <span className="block truncate text-xs text-mute">{p.brand} {p.model} · {p.engineCode} · {p.partNumber}</span>
                    </span>
                    <ArrowRight size={16} className="text-accent" />
                  </Link>
                ))}
                {results.length > 0 && (
                  <button onClick={submitSearch} className="mt-3 text-sm font-semibold uppercase tracking-widest text-accent hover:underline">
                    See all results →
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
