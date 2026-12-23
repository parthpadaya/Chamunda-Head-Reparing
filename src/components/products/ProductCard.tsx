"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Heart, MessageCircle, ShoppingCart } from "lucide-react";
import type { Product } from "@/types";
import { availabilityLabel, formatPrice } from "@/data/products";
import { useShop } from "@/store/shop";
import { buildWaUrl, useSiteStore } from "@/store/site";
import { ImageSlider } from "@/components/common/ImageSlider";

export function productWaMessage(p: Product, phone = "9825035374") {
  return buildWaUrl(
    phone,
    `Hello Chamunda Head Reparing, I would like to enquire about this product from your website:\n• Product: ${p.name}\n• Vehicle: ${p.brand} ${p.model}\n• Engine: ${p.engineModel} (${p.engineCode}) – ${p.engineType}\n• Condition: ${p.condition}\n• Part No: ${p.partNumber}\nPlease confirm availability, compatibility and price.`,
  );
}

export function WishlistButton({ id, className = "" }: { id: string; className?: string }) {
  const active = useShop((s) => s.wishlist.includes(id));
  const toggle = useShop((s) => s.toggleWishlist);
  return (
    <motion.button whileTap={{ scale: 0.8 }} onClick={() => toggle(id)} aria-pressed={active} aria-label={active ? "Remove from wishlist" : "Add to wishlist"} className={`flex h-10 w-10 items-center justify-center rounded-full border border-line bg-ink/70 backdrop-blur transition hover:border-accent ${className}`}>
      <Heart size={18} className={active ? "fill-accent text-accent" : "text-silver"} />
    </motion.button>
  );
}

export function AddToCartButton({ id, qty = 1, disabled, full = true }: { id: string; qty?: number; disabled?: boolean; full?: boolean }) {
  const add = useShop((s) => s.addToCart);
  const [done, setDone] = useState(false);
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.95 }}
      disabled={disabled}
      onClick={() => {
        add(id, qty);
        setDone(true);
        setTimeout(() => setDone(false), 2200);
      }}
      className={`inline-flex items-center justify-center gap-1.5 rounded-sm border border-accent/60 bg-ink px-3 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-accent transition hover:bg-accent/15 disabled:cursor-not-allowed disabled:opacity-40 ${full ? "w-full" : ""}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={done ? "d" : "a"} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }} transition={{ duration: 0.18 }} className="flex items-center gap-1.5">
          {done ? <Check size={14} /> : <ShoppingCart size={14} />}
          {done ? "Added" : "Add to Cart"}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}

export function BuyNowButton({ id, qty = 1, disabled, full = true }: { id: string; qty?: number; disabled?: boolean; full?: boolean }) {
  const add = useShop((s) => s.addToCart);
  const router = useRouter();
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.95 }}
      disabled={disabled}
      onClick={() => {
        add(id, qty);
        router.push("/cart");
      }}
      className={`inline-flex items-center justify-center gap-1.5 rounded-sm bg-accent px-3 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-ink transition hover:bg-accent2 disabled:cursor-not-allowed disabled:opacity-40 ${full ? "w-full" : ""}`}
    >
      Buy Now <ArrowRight size={14} />
    </motion.button>
  );
}

export function StockBadge({ a }: { a: Product["availability"] }) {
  const cls = a === "in-stock" ? "text-emerald-400" : a === "out-of-stock" ? "text-red-400" : "text-accent2";
  return <span className={`flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider ${cls}`}><span className="h-1.5 w-1.5 rounded-full bg-current" />{availabilityLabel[a]}</span>;
}

export function ProductCard({ p, showEngineCode = true }: { p: Product; showEngineCode?: boolean }) {
  const phone = useSiteStore((s) => s.business.phone);
  return (
    <motion.article layout initial={false} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.35 }} className="glow-border group flex flex-col overflow-hidden rounded-lg bg-card transition-transform duration-500 hover:-translate-y-1.5">
      <div className="relative aspect-[4/3] overflow-hidden bg-panel">
        <Link href={`/products/${p.slug}`} aria-label={`View ${p.name}`} className="block h-full w-full">
          <ImageSlider
            images={p.images}
            alt={p.name}
            sizes="(min-width:1280px) 22vw, (min-width:640px) 45vw, 95vw"
            imageClassName="object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-card via-transparent to-transparent opacity-70" />
        </Link>
        <div className="pointer-events-none absolute left-3 top-3 z-20 flex flex-col gap-1.5">
          <span className="rounded-sm bg-accent px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-ink">{p.condition}</span>
          <span className="rounded-sm bg-ink/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-silver backdrop-blur">Demo inventory</span>
        </div>
        <WishlistButton id={p.id} className="absolute right-3 top-3 z-20" />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-[11px] uppercase tracking-[0.2em] text-accent">{p.category === "car" ? "Car" : "Diesel"} · {p.engineType}</p>
        <h3 className="font-display mt-1.5 text-lg font-semibold uppercase leading-tight">
          <Link href={`/products/${p.slug}`} className="hover:text-accent">{p.name}</Link>
        </h3>
        <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
          <dt className="text-mute">Vehicle</dt><dd className="truncate text-right text-silver">{p.brand} {p.model}</dd>
          <dt className="text-mute">Engine</dt><dd className="truncate text-right text-silver">{p.engineModel}</dd>
          {showEngineCode && <><dt className="text-mute">Engine code</dt><dd className="text-right text-silver">{p.engineCode}</dd></>}
          <dt className="text-mute">Part no.</dt><dd className="truncate text-right text-silver">{p.partNumber}</dd>
        </dl>
        <div className="mt-4 flex items-end justify-between border-t border-line pt-4">
          <div>
            <p className="font-display text-xl font-bold text-white">{formatPrice(p.price)}</p>
            {p.price != null && <p className="text-[10px] uppercase tracking-wider text-mute">Demo price</p>}
          </div>
          <StockBadge a={p.availability} />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <AddToCartButton id={p.id} disabled={p.availability === "out-of-stock"} />
          <BuyNowButton id={p.id} disabled={p.availability === "out-of-stock"} />
        </div>
        <div className="mt-3 flex items-center justify-between gap-2">
          <Link href={`/products/${p.slug}`} className="hover-underline text-xs font-semibold uppercase tracking-[0.18em] text-silver hover:text-accent">View Details</Link>
          <a href={productWaMessage(p, phone)} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp enquiry for ${p.name}`} className="inline-flex items-center gap-1.5 rounded-sm bg-[#1fa855] px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-white transition hover:bg-[#25c564] active:scale-95">
            <MessageCircle size={14} /> WhatsApp
          </a>
        </div>
      </div>
    </motion.article>
  );
}
