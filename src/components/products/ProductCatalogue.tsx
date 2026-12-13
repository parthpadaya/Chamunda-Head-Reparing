"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Filter, Search, X } from "lucide-react";
import { searchProducts } from "@/data/products";
import { useSiteStore } from "@/store/site";
import { ProductCard } from "./ProductCard";
import type { Availability, ProductType } from "@/types";

interface Filters {
  q: string;
  category: string;
  type: string;
  condition: string;
  brand: string;
  model: string;
  engineModel: string;
  engineCode: string;
  partNumber: string;
  availability: string;
  maxPrice: number;
}

const EMPTY: Filters = { q: "", category: "", type: "", condition: "", brand: "", model: "", engineModel: "", engineCode: "", partNumber: "", availability: "", maxPrice: 100000 };
const PAGE_SIZE = 6;
const uniq = (a: string[]) => Array.from(new Set(a)).sort();

const chips: { label: string; set: Partial<Filters> }[] = [
  { label: "All", set: {} },
  { label: "Car Engine Heads", set: { category: "car", type: "head" } },
  { label: "Diesel Engine Heads", set: { category: "diesel", type: "head" } },
  { label: "New", set: { condition: "New", type: "head" } },
  { label: "Reconditioned", set: { condition: "Reconditioned", type: "head" } },
  { label: "Valves", set: { type: "valve" } },
  { label: "Valve Guides", set: { type: "guide" } },
  { label: "Valve Seats", set: { type: "seat" } },
  { label: "Other Components", set: { type: "other" } },
];

function Sel({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] uppercase tracking-[0.18em] text-mute">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="w-full rounded-sm border border-line bg-ink px-3 py-2.5 text-sm outline-none focus:border-accent">
        <option value="">All</option>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </label>
  );
}

export function ProductCatalogue() {
  const products = useSiteStore((s) => s.products);
  const maxPriceCap = useMemo(
    () => Math.max(50000, ...products.map((p) => p.price ?? 0)),
    [products],
  );
  const sp = useSearchParams();
  const spKey = sp.toString();
  const [prevSp, setPrevSp] = useState(spKey);
  const [f, setF] = useState<Filters>(() => ({
    ...EMPTY,
    maxPrice: maxPriceCap,
    q: sp.get("q") ?? "",
    category: sp.get("category") ?? "",
    type: sp.get("type") ?? "",
    condition: sp.get("condition") ?? "",
    brand: sp.get("brand") ?? "",
  }));
  const [sort, setSort] = useState("featured");
  const [page, setPage] = useState(1);
  const [drawer, setDrawer] = useState(false);

  if (spKey !== prevSp) {
    setPrevSp(spKey);
    setF({
      ...EMPTY,
      maxPrice: maxPriceCap,
      q: sp.get("q") ?? "",
      category: sp.get("category") ?? "",
      type: sp.get("type") ?? "",
      condition: sp.get("condition") ?? "",
      brand: sp.get("brand") ?? "",
    });
    setPage(1);
  }

  useEffect(() => {
    document.documentElement.classList.toggle("lenis-stopped", drawer);
    return () => document.documentElement.classList.remove("lenis-stopped");
  }, [drawer]);

  const set = <K extends keyof Filters>(k: K, v: Filters[K]) => {
    setF((o) => ({ ...o, [k]: v }));
    setPage(1);
  };

  const brands = uniq(products.map((p) => p.brand));
  const models = uniq(products.filter((p) => !f.brand || p.brand === f.brand).map((p) => p.model));
  const engineModels = uniq(products.map((p) => p.engineModel));
  const codes = uniq(products.map((p) => p.engineCode));

  const filtered = useMemo(() => {
    let list = searchProducts(f.q, products);
    list = list.filter(
      (p) =>
        (!f.category || p.category === f.category) &&
        (!f.type || p.type === (f.type as ProductType)) &&
        (!f.condition || p.condition === f.condition) &&
        (!f.brand || p.brand === f.brand) &&
        (!f.model || p.model === f.model) &&
        (!f.engineModel || p.engineModel === f.engineModel) &&
        (!f.engineCode || p.engineCode === f.engineCode) &&
        (!f.partNumber || p.partNumber.toLowerCase().includes(f.partNumber.toLowerCase())) &&
        (!f.availability || p.availability === (f.availability as Availability)) &&
        (p.price == null || p.price <= f.maxPrice),
    );
    const s = [...list];
    if (sort === "price-asc") s.sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
    if (sort === "price-desc") s.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
    if (sort === "name") s.sort((a, b) => a.name.localeCompare(b.name));
    return s;
  }, [f, sort, products]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const cur = Math.min(page, pages);
  const visible = filtered.slice((cur - 1) * PAGE_SIZE, cur * PAGE_SIZE);
  const activeChip = chips.findIndex((c) => Object.entries(c.set).every(([k, v]) => f[k as keyof Filters] === v) && (c.label === "All" ? !f.category && !f.type && !f.condition : true));

  const filterPanel = (
    <div className="space-y-4">
      <Sel label="Car / Diesel" value={f.category} onChange={(v) => set("category", v)} options={[["car", "Car"], ["diesel", "Diesel"]]} />
      <Sel label="Condition" value={f.condition} onChange={(v) => set("condition", v)} options={[["New", "New"], ["Reconditioned", "Reconditioned"]]} />
      <Sel label="Vehicle Brand" value={f.brand} onChange={(v) => { set("brand", v); set("model", ""); }} options={brands.map((b) => [b, b])} />
      <Sel label="Vehicle Model" value={f.model} onChange={(v) => set("model", v)} options={models.map((b) => [b, b])} />
      <Sel label="Engine Model" value={f.engineModel} onChange={(v) => set("engineModel", v)} options={engineModels.map((b) => [b, b])} />
      <Sel label="Engine Code" value={f.engineCode} onChange={(v) => set("engineCode", v)} options={codes.map((b) => [b, b])} />
      <label className="block">
        <span className="mb-1 block text-[11px] uppercase tracking-[0.18em] text-mute">Part Number</span>
        <input value={f.partNumber} onChange={(e) => set("partNumber", e.target.value)} placeholder="e.g. DEMO-DH" className="w-full rounded-sm border border-line bg-ink px-3 py-2.5 text-sm outline-none focus:border-accent" />
      </label>
      <Sel label="Availability" value={f.availability} onChange={(v) => set("availability", v)} options={[["in-stock", "In stock (demo)"], ["enquire", "Enquire"], ["out-of-stock", "Out of stock (demo)"]]} />
      <label className="block">
        <span className="mb-1 flex justify-between text-[11px] uppercase tracking-[0.18em] text-mute"><span>Max Price (demo)</span><span className="text-accent">₹{f.maxPrice.toLocaleString("en-IN")}</span></span>
        <input type="range" min={1000} max={maxPriceCap} step={500} value={Math.min(f.maxPrice, maxPriceCap)} onChange={(e) => set("maxPrice", Number(e.target.value))} className="w-full accent-[#ff6a00]" />
      </label>
      <button onClick={() => { setF({ ...EMPTY, maxPrice: maxPriceCap }); setPage(1); }} className="w-full rounded-sm border border-line py-2.5 text-xs font-semibold uppercase tracking-widest text-silver transition hover:border-accent hover:text-accent">Clear all filters</button>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
      <div className="mb-6 rounded-md border border-accent/30 bg-accent/10 p-4 text-sm text-silver">
        <strong className="text-accent2">Demo inventory:</strong> products below are sample listings to demonstrate the shop. Real stock, prices, OEM numbers and compatibility must be confirmed with the shop before purchase.
      </div>

      <div className="-mx-5 mb-6 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:px-0" role="tablist" aria-label="Product categories">
        {chips.map((c, i) => (
          <button key={c.label} role="tab" aria-selected={i === activeChip} onClick={() => { setF({ ...EMPTY, maxPrice: maxPriceCap, q: f.q, ...c.set }); setPage(1); }} className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition ${i === activeChip ? "border-accent bg-accent text-ink" : "border-line text-silver hover:border-accent"}`}>{c.label}</button>
        ))}
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-mute" />
          <input value={f.q} onChange={(e) => set("q", e.target.value)} aria-label="Search products" placeholder="Search name, engine code, brand, model, part number" className="w-full rounded-sm border border-line bg-card py-3 pl-10 pr-3 text-sm outline-none focus:border-accent" />
        </div>
        <select aria-label="Sort products" value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-sm border border-line bg-card px-3 py-3 text-sm outline-none focus:border-accent">
          <option value="featured">Sort: Featured</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="name">Name A–Z</option>
        </select>
        <button onClick={() => setDrawer(true)} className="flex items-center gap-2 rounded-sm border border-accent px-4 py-3 text-sm font-semibold uppercase tracking-wider text-accent lg:hidden"><Filter size={16} /> Filters</button>
      </div>

      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside className="glow-border hidden h-fit rounded-lg bg-card p-5 lg:sticky lg:top-24 lg:block">
          <h2 className="font-display mb-4 text-lg font-semibold uppercase">Filters</h2>
          {filterPanel}
        </aside>

        <div>
          <p className="mb-4 text-sm text-mute" aria-live="polite">{`${filtered.length} product${filtered.length === 1 ? "" : "s"} found`}</p>
          {visible.length === 0 ? (
            <div className="glow-border rounded-lg bg-card p-12 text-center">
              <p className="font-display text-2xl uppercase">No products match</p>
              <p className="mt-2 text-mute">Try clearing some filters, or ask the shop on WhatsApp – we may be able to source it.</p>
              <button onClick={() => { setF({ ...EMPTY, maxPrice: maxPriceCap }); setPage(1); }} className="mt-5 text-sm font-semibold uppercase tracking-widest text-accent hover:underline">Clear filters</button>
            </div>
          ) : (
            <motion.div layout className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              <AnimatePresence mode="popLayout">{visible.map((p) => <ProductCard key={p.id} p={p} />)}</AnimatePresence>
            </motion.div>
          )}

          {pages > 1 && (
            <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-2">
              <button disabled={cur === 1} onClick={() => setPage(cur - 1)} aria-label="Previous page" className="flex h-10 w-10 items-center justify-center rounded border border-line disabled:opacity-30"><ChevronLeft size={18} /></button>
              {Array.from({ length: pages }).map((_, i) => (
                <button key={i} onClick={() => setPage(i + 1)} aria-current={cur === i + 1} className={`h-10 w-10 rounded border text-sm font-semibold ${cur === i + 1 ? "border-accent bg-accent text-ink" : "border-line hover:border-accent"}`}>{i + 1}</button>
              ))}
              <button disabled={cur === pages} onClick={() => setPage(cur + 1)} aria-label="Next page" className="flex h-10 w-10 items-center justify-center rounded border border-line disabled:opacity-30"><ChevronRight size={18} /></button>
            </nav>
          )}
        </div>
      </div>

      <AnimatePresence>
        {drawer && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawer(false)} className="fixed inset-0 z-[70] bg-black/70 lg:hidden" />
            <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "tween", duration: 0.35 }} data-lenis-prevent className="fixed inset-y-0 right-0 z-[80] w-[88%] max-w-sm overflow-y-auto bg-panel p-6 lg:hidden" role="dialog" aria-label="Filters">
              <div className="mb-5 flex items-center justify-between"><h2 className="font-display text-xl font-semibold uppercase">Filters</h2><button onClick={() => setDrawer(false)} aria-label="Close filters"><X /></button></div>
              {filterPanel}
              <button onClick={() => setDrawer(false)} className="mt-6 w-full rounded-sm bg-accent py-3 text-sm font-bold uppercase tracking-widest text-ink">Show {filtered.length} results</button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
