"use client";

import { useMemo, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Car, ChevronDown, ChevronUp, MessageCircle, Search, Wrench } from "lucide-react";
import { SectionTitle } from "@/components/common/SectionTitle";
import { Button } from "@/components/common/Button";
import { useSiteStore } from "@/store/site";
import { VEHICLE_CATALOG, getBrandsForCategory, getModelsForBrand } from "@/data/vehicles";
import { WA_MESSAGES } from "@/data/business";
import { buildWaUrl } from "@/store/site";
import { ProductCard } from "./ProductCard";
import type { VehicleCategory } from "@/types";

const uniq = (a: string[]) => Array.from(new Set(a)).sort();
type Opt = string | { value: string; label: string };

function Select({ label, value, onChange, options, disabled }: { label: string; value: string; onChange: (v: string) => void; options: Opt[]; disabled?: boolean }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] uppercase tracking-[0.2em] text-mute">{label}</span>
      <select value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)} className="w-full rounded-sm border border-line bg-ink px-3 py-3 text-sm text-white outline-none transition focus:border-accent disabled:opacity-40">
        <option value="">Select {label.toLowerCase()}</option>
        {options.map((o) => {
          const val = typeof o === "string" ? o : o.value;
          const lbl = typeof o === "string" ? o : o.label;
          return <option key={val} value={val}>{lbl}</option>;
        })}
      </select>
    </label>
  );
}

export function CompatibilityFinder() {
  const products = useSiteStore((s) => s.products);
  const phone = useSiteStore((s) => s.business.phone);
  const [cat, setCat] = useState<"" | VehicleCategory>("");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [eType, setEType] = useState("");
  const [browseOpen, setBrowseOpen] = useState(false);
  const [dirSearch, setDirSearch] = useState("");

  const brands = useMemo(() => getBrandsForCategory(cat), [cat]);
  const models = useMemo(() => {
    if (brand) return getModelsForBrand(brand, cat);
    const fromCatalog = VEHICLE_CATALOG.flatMap((g) =>
      (cat ? g.models.filter((item) => item.categories.includes(cat)) : g.models).map((item) => item.model),
    );
    return uniq(fromCatalog);
  }, [brand, cat]);

  const matchingPool = useMemo(
    () =>
      products.filter(
        (p) =>
          (!cat || p.category === cat) &&
          (!brand || p.brand === brand) &&
          (!model || p.model === model),
      ),
    [products, cat, brand, model],
  );

  const types = uniq((matchingPool.length > 0 ? matchingPool : products).map((p) => p.engineType));

  const active = Boolean(cat || brand || model || eType);
  const results = products.filter(
    (p) =>
      (!cat || p.category === cat) &&
      (!brand || p.brand === brand) &&
      (!model || p.model === model) &&
      (!eType || p.engineType === eType),
  );

  const filteredDirectory = useMemo(() => {
    const q = dirSearch.trim().toLowerCase();
    return VEHICLE_CATALOG.filter((g) => g.brand !== "Other")
      .map((g) => {
        const list = cat ? g.models.filter((item) => item.categories.includes(cat)) : g.models;
        if (!q) return { brand: g.brand, models: list };
        if (g.brand.toLowerCase().includes(q)) return { brand: g.brand, models: list };
        return { brand: g.brand, models: list.filter((item) => item.model.toLowerCase().includes(q)) };
      })
      .filter((g) => g.models.length > 0);
  }, [cat, dirSearch]);

  const totalModels = useMemo(
    () => VEHICLE_CATALOG.filter((g) => g.brand !== "Other").reduce((sum, g) => sum + g.models.length, 0),
    [],
  );

  const reset = () => { setCat(""); setBrand(""); setModel(""); setEType(""); };

  const selectedLabel = [brand, model].filter(Boolean).join(" ") || "your vehicle";
  const quoteQuery = new URLSearchParams();
  if (cat) quoteQuery.set("type", cat);
  if (brand) quoteQuery.set("brand", brand);
  if (model) quoteQuery.set("model", model);
  const quoteHref = `/repair-enquiry${quoteQuery.toString() ? `?${quoteQuery.toString()}` : ""}`;
  const waCustom = `${WA_MESSAGES.product}\nVehicle: ${brand || "Any brand"} ${model || ""} (${cat === "car" ? "Car / Petrol" : cat === "diesel" ? "Diesel" : "Car / Diesel"})`;

  return (
    <section className="relative py-24" aria-labelledby="finder">
      <div className="mx-auto max-w-7xl px-5 sm:px-8" id="finder">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionTitle
            eyebrow="Compatibility Finder"
            title={["FIND A MATCHING", "ENGINE HEAD."]}
            text="Select from all car & diesel brands and models. Confirm exact head availability, compatibility and price with the workshop before purchase."
          />
          <button
            type="button"
            onClick={() => setBrowseOpen((v) => !v)}
            aria-expanded={browseOpen}
            className="inline-flex items-center gap-2 rounded-sm border border-accent/50 bg-card px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-accent transition hover:bg-accent hover:text-ink"
          >
            <Car size={16} />
            {browseOpen ? "Hide" : "Browse"} All Cars &amp; Models ({totalModels}+)
            {browseOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </button>
        </div>

        <div className="glow-border mt-10 rounded-xl bg-card p-6 sm:p-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Select
              label="Vehicle Category"
              value={cat}
              onChange={(v) => { setCat(v as "" | VehicleCategory); setBrand(""); setModel(""); setEType(""); }}
              options={[{ value: "car", label: "Car (Petrol)" }, { value: "diesel", label: "Diesel" }]}
            />
            <Select label="Brand" value={brand} onChange={(v) => { setBrand(v); setModel(""); setEType(""); }} options={brands} />
            <Select label="Model" value={model} onChange={(v) => { setModel(v); setEType(""); }} options={models} />
            <Select label="Engine Type" value={eType} onChange={setEType} options={types} />
          </div>
          {active && <button type="button" onClick={reset} className="mt-4 text-xs font-semibold uppercase tracking-widest text-accent hover:underline">Reset selection</button>}
        </div>

        {browseOpen && (
          <div className="glow-border mt-6 rounded-xl bg-panel p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
              <div>
                <h3 className="font-display text-2xl font-bold uppercase">All Supported Cars &amp; Models</h3>
                <p className="text-xs text-mute">Click any model to select it in the finder above.</p>
              </div>
              <div className="relative w-full sm:w-72">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-mute" />
                <input
                  value={dirSearch}
                  onChange={(e) => setDirSearch(e.target.value)}
                  placeholder="Search brand or model…"
                  aria-label="Search cars and models"
                  className="w-full rounded-sm border border-line bg-ink py-2.5 pl-9 pr-3 text-sm text-white outline-none focus:border-accent"
                />
              </div>
            </div>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredDirectory.map((g) => (
                <div key={g.brand} className="rounded-lg border border-line bg-card/60 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <h4 className="font-display text-lg font-semibold uppercase tracking-wide text-accent">{g.brand}</h4>
                    <span className="text-[11px] text-mute">{g.models.length} models</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {g.models.map((item) => {
                      const isSel = brand === g.brand && model === item.model;
                      return (
                        <button
                          key={item.model}
                          type="button"
                          onClick={() => {
                            setBrand(g.brand);
                            setModel(item.model);
                            setEType("");
                            setBrowseOpen(false);
                          }}
                          className={`rounded-sm border px-2.5 py-1 text-xs transition ${
                            isSel
                              ? "border-accent bg-accent font-semibold text-ink"
                              : "border-line bg-ink text-silver hover:border-accent hover:text-white"
                          }`}
                        >
                          {item.model}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-8" aria-live="polite">
          {!active ? (
            <p className="text-mute">Choose a brand or model above (or click &ldquo;Browse All Cars &amp; Models&rdquo;) to check engine heads and repair options.</p>
          ) : results.length === 0 ? (
            <div className="glow-border flex flex-col justify-between gap-6 rounded-xl bg-card p-6 sm:flex-row sm:items-center sm:p-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">Vehicle Selected</p>
                <h3 className="font-display mt-1 text-2xl font-bold uppercase">{selectedLabel}</h3>
                <p className="mt-2 max-w-xl text-sm text-mute">
                  We handle car &amp; diesel engine head repair, reconditioning, and sourcing for {selectedLabel}. Ask the workshop directly for exact head availability or a repair inspection.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Button href={quoteHref} size="md"><Wrench size={15} /> Request Quote</Button>
                <Button href={buildWaUrl(phone, waCustom)} variant="whatsapp" size="md"><MessageCircle size={15} /> WhatsApp Enquiry</Button>
              </div>
            </div>
          ) : (
            <>
              <p className="mb-5 text-sm text-silver">{results.length} sample listing{results.length > 1 ? "s" : ""} match</p>
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
                <AnimatePresence>{results.slice(0, 8).map((p) => <ProductCard key={p.id} p={p} showEngineCode={false} />)}</AnimatePresence>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
