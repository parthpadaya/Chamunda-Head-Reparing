"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Minus, Plus, MessageCircle, Phone, Heart } from "lucide-react";
import type { Product } from "@/types";
import { ProductGallery } from "./ProductGallery";
import { AddToCartButton, BuyNowButton, StockBadge, WishlistButton, productWaMessage } from "./ProductCard";
import { Button } from "@/components/common/Button";
import { formatPrice, typeLabel } from "@/data/products";
import { useRecent } from "@/store/shop";
import { buildTelUrl, useSiteStore } from "@/store/site";

export function ProductDetail({ p }: { p: Product }) {
  const [qty, setQty] = useState(1);
  const push = useRecent((s) => s.push);
  const phone = useSiteStore((s) => s.business.phone);
  useEffect(() => push(p.id), [p.id, push]);

  const rows: [string, string][] = [
    ["Category", `${p.category === "car" ? "Car" : "Diesel"} · ${typeLabel[p.type]}`],
    ["Vehicle compatibility", `${p.brand} ${p.model} (sample data – confirm)`],
    ["Engine model", p.engineModel],
    ["Engine code", p.engineCode],
    ["Engine type", p.engineType],
    ["Condition", p.condition],
    ["Part number", `${p.partNumber} (demo)`],
  ];

  return (
    <div className="mx-auto grid max-w-7xl gap-10 px-5 pb-16 pt-32 sm:px-8 lg:grid-cols-2 lg:gap-14">
      <ProductGallery images={p.images} name={p.name} />
      <div>
        <nav aria-label="Breadcrumb" className="mb-4 text-xs uppercase tracking-[0.2em] text-mute">
          <Link href="/products" className="hover:text-accent">Products</Link> / <span className="text-white">{typeLabel[p.type]}</span>
        </nav>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="rounded-sm bg-accent px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-ink">{p.condition}</span>
          <span className="rounded-sm border border-line px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-silver">Demo inventory</span>
        </div>
        <h1 className="font-display text-4xl font-bold uppercase leading-tight sm:text-5xl">{p.name}</h1>
        <div className="mt-5 flex flex-wrap items-end justify-between gap-3 border-y border-line py-5">
          <div>
            <p className="font-display text-4xl font-bold text-accent">{formatPrice(p.price)}</p>
            <p className="text-xs text-mute">{p.price != null ? "Demo price – not a real quotation" : "Contact the shop for pricing"}</p>
          </div>
          <StockBadge a={p.availability} />
        </div>
        <p className="mt-5 leading-relaxed text-silver">{p.description}</p>

        <dl className="mt-6 divide-y divide-line rounded-lg border border-line bg-card text-sm">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 px-4 py-3"><dt className="text-mute">{k}</dt><dd className="text-right font-medium">{v}</dd></div>
          ))}
        </dl>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <div className="flex items-center rounded-sm border border-line" role="group" aria-label="Quantity">
            <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity" className="flex h-11 w-11 items-center justify-center hover:text-accent"><Minus size={16} /></button>
            <span className="w-10 text-center font-semibold" aria-live="polite">{qty}</span>
            <button onClick={() => setQty((q) => Math.min(99, q + 1))} aria-label="Increase quantity" className="flex h-11 w-11 items-center justify-center hover:text-accent"><Plus size={16} /></button>
          </div>
          <div className="min-w-[140px] flex-1"><AddToCartButton id={p.id} qty={qty} disabled={p.availability === "out-of-stock"} /></div>
          <div className="min-w-[140px] flex-1"><BuyNowButton id={p.id} qty={qty} disabled={p.availability === "out-of-stock"} /></div>
          <WishlistButton id={p.id} className="h-11 w-11" />
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <Button href={productWaMessage(p, phone)} variant="whatsapp"><MessageCircle size={15} /> Enquire on WhatsApp</Button>
          <Button href={buildTelUrl(phone)} variant="secondary"><Phone size={15} /> Contact the Shop</Button>
        </div>
        <p className="mt-5 flex items-start gap-2 text-xs text-mute"><Heart size={14} className="mt-0.5 shrink-0" /> Add items to cart or click Buy Now to submit an order request straight to the workshop admin panel.</p>
      </div>
    </div>
  );
}
