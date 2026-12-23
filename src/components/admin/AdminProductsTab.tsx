"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { useSiteStore } from "@/store/site";
import { BRANDS, getModelsForBrand } from "@/data/vehicles";
import { formatPrice } from "@/data/products";
import { inputCls } from "@/components/forms/Field";
import { Button } from "@/components/common/Button";
import { AdminMultiImageField } from "@/components/admin/AdminMultiImageField";
import type { Availability, Condition, Product, ProductType, VehicleCategory } from "@/types";

interface ProductDraft {
  name: string;
  category: VehicleCategory;
  type: ProductType;
  brand: string;
  model: string;
  engineModel: string;
  engineCode: string;
  engineType: "Petrol" | "Diesel";
  condition: Condition;
  partNumber: string;
  priceText: string;
  availability: Availability;
  images: string[];
  description: string;
}

const emptyDraft = (): ProductDraft => ({
  name: "",
  category: "car",
  type: "head",
  brand: "Maruti Suzuki",
  model: "Swift",
  engineModel: "",
  engineCode: "",
  engineType: "Petrol",
  condition: "Reconditioned",
  partNumber: "",
  priceText: "",
  availability: "in-stock",
  images: ["/images/car-head.jpg"],
  description: "Quality inspected cylinder head / automotive component from Chamunda Head Reparing.",
});

export function AdminProductsTab() {
  const products = useSiteStore((s) => s.products);
  const addProduct = useSiteStore((s) => s.addProduct);
  const updateProduct = useSiteStore((s) => s.updateProduct);
  const deleteProduct = useSiteStore((s) => s.deleteProduct);

  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [draft, setDraft] = useState<ProductDraft>(emptyDraft);

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    return products.filter((p) => {
      if (cat && p.category !== cat) return false;
      if (!t) return true;
      return [p.name, p.brand, p.model, p.partNumber, p.engineModel].join(" ").toLowerCase().includes(t);
    });
  }, [products, q, cat]);

  const brandModels = getModelsForBrand(draft.brand);

  const startCreate = () => {
    setEditingId(null);
    setDraft(emptyDraft());
    setFormOpen(true);
  };

  const startEdit = (p: Product) => {
    setEditingId(p.id);
    setDraft({
      name: p.name,
      category: p.category,
      type: p.type,
      brand: p.brand,
      model: p.model,
      engineModel: p.engineModel,
      engineCode: p.engineCode,
      engineType: p.engineType,
      condition: p.condition,
      partNumber: p.partNumber,
      priceText: p.price != null ? String(p.price) : "",
      availability: p.availability,
      images: p.images.length > 0 ? p.images : ["/images/car-head.jpg"],
      description: p.description,
    });
    setFormOpen(true);
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.name.trim()) return;
    const numericPrice = draft.priceText.trim() ? Number(draft.priceText.trim()) : null;
    const cleanImages = draft.images.filter(Boolean);
    const payload = {
      name: draft.name.trim(),
      category: draft.category,
      type: draft.type,
      brand: draft.brand.trim() || "Other",
      model: draft.model.trim() || "Universal",
      engineModel: draft.engineModel.trim() || "Standard",
      engineCode: draft.engineCode.trim() || "N/A",
      engineType: draft.engineType,
      condition: draft.condition,
      partNumber: draft.partNumber.trim() || `CHR-${Date.now().toString().slice(-4)}`,
      price: Number.isFinite(numericPrice) ? numericPrice : null,
      availability: draft.availability,
      description: draft.description.trim(),
      images: cleanImages.length > 0 ? cleanImages : ["/images/car-head.jpg"],
    };
    if (editingId) {
      updateProduct(editingId, payload);
    } else {
      addProduct(payload);
    }
    setFormOpen(false);
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[230px]">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-mute" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search products, brand, model…"
              className="w-full rounded-sm border border-line bg-ink py-2.5 pl-9 pr-3 text-sm text-white outline-none focus:border-accent"
            />
          </div>
          <select
            value={cat}
            onChange={(e) => setCat(e.target.value)}
            aria-label="Filter by category"
            className="rounded-sm border border-line bg-ink px-3 py-2.5 text-sm text-white outline-none focus:border-accent"
          >
            <option value="">All Categories ({products.length})</option>
            <option value="car">Car (Petrol)</option>
            <option value="diesel">Diesel</option>
          </select>
        </div>
        <Button onClick={startCreate} size="md">
          <Plus size={16} /> Add New Product
        </Button>
      </div>

      {formOpen && (
        <form onSubmit={save} className="glow-border rounded-xl bg-panel p-6">
          <div className="mb-5 flex items-center justify-between border-b border-line pb-3">
            <h3 className="font-display text-xl font-bold uppercase">
              {editingId ? "Edit Product" : "Add New Product"}
            </h3>
            <button type="button" onClick={() => setFormOpen(false)} aria-label="Close form" className="text-mute hover:text-white">
              <X size={20} />
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-[11px] uppercase tracking-wider text-silver">Product Name *</span>
              <input required value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="e.g. Diesel Cylinder Head – Innova Crysta 2.4" className={inputCls} />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] uppercase tracking-wider text-silver">Category</span>
              <select value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value as VehicleCategory })} className={inputCls}>
                <option value="car">Car (Petrol)</option>
                <option value="diesel">Diesel</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] uppercase tracking-wider text-silver">Brand</span>
              <select value={draft.brand} onChange={(e) => setDraft({ ...draft, brand: e.target.value })} className={inputCls}>
                {BRANDS.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] uppercase tracking-wider text-silver">Model</span>
              <input list="admin-brand-models" value={draft.model} onChange={(e) => setDraft({ ...draft, model: e.target.value })} className={inputCls} />
              <datalist id="admin-brand-models">
                {brandModels.map((m) => <option key={m} value={m} />)}
              </datalist>
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] uppercase tracking-wider text-silver">Part Type</span>
              <select value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value as ProductType })} className={inputCls}>
                <option value="head">Engine Head</option>
                <option value="valve">Valves</option>
                <option value="guide">Valve Guides</option>
                <option value="seat">Valve Seats</option>
                <option value="other">Other Components</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] uppercase tracking-wider text-silver">Engine Model</span>
              <input value={draft.engineModel} onChange={(e) => setDraft({ ...draft, engineModel: e.target.value })} placeholder="e.g. 2.4 GD" className={inputCls} />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] uppercase tracking-wider text-silver">Engine Code</span>
              <input value={draft.engineCode} onChange={(e) => setDraft({ ...draft, engineCode: e.target.value })} placeholder="e.g. 2GD-FTV" className={inputCls} />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] uppercase tracking-wider text-silver">Fuel / Engine Type</span>
              <select value={draft.engineType} onChange={(e) => setDraft({ ...draft, engineType: e.target.value as "Petrol" | "Diesel" })} className={inputCls}>
                <option value="Petrol">Petrol</option>
                <option value="Diesel">Diesel</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] uppercase tracking-wider text-silver">Condition</span>
              <select value={draft.condition} onChange={(e) => setDraft({ ...draft, condition: e.target.value as Condition })} className={inputCls}>
                <option value="Reconditioned">Reconditioned</option>
                <option value="New">New</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] uppercase tracking-wider text-silver">Part Number</span>
              <input value={draft.partNumber} onChange={(e) => setDraft({ ...draft, partNumber: e.target.value })} placeholder="e.g. CHR-DH-101" className={inputCls} />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] uppercase tracking-wider text-silver">Price (INR, blank = Price on request)</span>
              <input type="number" min={0} value={draft.priceText} onChange={(e) => setDraft({ ...draft, priceText: e.target.value })} placeholder="Leave blank for on request" className={inputCls} />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] uppercase tracking-wider text-silver">Availability</span>
              <select value={draft.availability} onChange={(e) => setDraft({ ...draft, availability: e.target.value as Availability })} className={inputCls}>
                <option value="in-stock">In Stock</option>
                <option value="enquire">Enquire</option>
                <option value="out-of-stock">Out of Stock</option>
              </select>
            </label>
            <div className="sm:col-span-2 lg:col-span-3">
              <AdminMultiImageField
                label="Product Photos (Upload 1 or More — Shown as Slider on User Side)"
                images={draft.images}
                onChange={(nextImages) => setDraft((prev) => ({ ...prev, images: nextImages }))}
              />
            </div>
            <label className="block sm:col-span-2 lg:col-span-3">
              <span className="mb-1 block text-[11px] uppercase tracking-wider text-silver">Description</span>
              <textarea rows={2} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} className={inputCls} />
            </label>
          </div>
          <div className="mt-5 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button type="submit">{editingId ? "Save Changes" : "Create Product"}</Button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-line bg-card">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-line bg-panel text-[11px] uppercase tracking-wider text-mute">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Vehicle</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Availability</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-white/[0.02]">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="relative h-12 w-14 shrink-0 overflow-hidden rounded bg-panel">
                      <Image src={p.images[0]} alt={p.name} fill sizes="60px" className="object-cover" />
                    </div>
                    <div>
                      <p className="font-semibold text-white">{p.name}</p>
                      <p className="text-xs text-mute">
                        {p.partNumber} · {p.condition}
                        {p.images.length > 1 && (
                          <span className="ml-2 rounded bg-accent/15 px-1.5 py-0.5 text-[10px] font-semibold text-accent">
                            {p.images.length} slides
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-silver">{p.brand} {p.model}</td>
                <td className="px-4 py-3 font-semibold text-accent">{formatPrice(p.price)}</td>
                <td className="px-4 py-3">
                  <select
                    value={p.availability}
                    aria-label={`Availability for ${p.name}`}
                    onChange={(e) => updateProduct(p.id, { availability: e.target.value as Availability })}
                    className="rounded-sm border border-line bg-ink px-2.5 py-1.5 text-xs text-silver outline-none focus:border-accent"
                  >
                    <option value="in-stock">In stock</option>
                    <option value="enquire">Enquire</option>
                    <option value="out-of-stock">Out of stock</option>
                  </select>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => startEdit(p)}
                      aria-label={`Edit ${p.name}`}
                      className="rounded p-2 text-silver hover:bg-white/5 hover:text-accent"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteProduct(p.id)}
                      aria-label={`Delete ${p.name}`}
                      className="rounded p-2 text-mute hover:bg-red-500/10 hover:text-red-400"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
