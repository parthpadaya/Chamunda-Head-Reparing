"use client";

import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle, Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { PageHero } from "@/components/common/PageHero";
import { Button } from "@/components/common/Button";
import { formatPrice, getProductById } from "@/data/products";
import { waLink } from "@/data/business";
import { useShop } from "@/store/shop";

export function CartView() {
  const { cart, setQty, removeFromCart, clearCart, hydrated } = useShop();
  const lines = cart.map((l) => ({ ...l, p: getProductById(l.id) })).filter((l): l is typeof l & { p: NonNullable<typeof l.p> } => Boolean(l.p));
  const priced = lines.filter((l) => l.p.price != null);
  const total = priced.reduce((s, l) => s + (l.p.price ?? 0) * l.qty, 0);
  const unpriced = lines.length - priced.length;

  const message = `Hello Chamunda Head Reparing, I would like to enquire about these items from my website cart:\n${lines.map((l) => `• ${l.p.name} (${l.p.partNumber}) × ${l.qty}`).join("\n")}\nPlease confirm availability, compatibility and price.`;

  return (
    <>
      <PageHero eyebrow="Cart" title={["YOUR CART."]} text="Demo cart saved in this browser. Checkout is not online – send your list to the shop to confirm and buy." crumbs={[{ label: "Cart" }]} />
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        {!hydrated ? (
          <div className="h-48 animate-pulse rounded-lg bg-card" />
        ) : lines.length === 0 ? (
          <div className="glow-border mx-auto max-w-lg rounded-xl bg-card p-12 text-center">
            <ShoppingCart className="mx-auto text-accent" size={44} />
            <h2 className="font-display mt-4 text-2xl uppercase">Your cart is empty</h2>
            <p className="mt-2 text-mute">Browse engine heads and components to add them here.</p>
            <div className="mt-6"><Button href="/products">Shop Engine Heads</Button></div>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
            <ul className="space-y-4">
              <AnimatePresence initial={false}>
                {lines.map(({ p, qty }) => (
                  <motion.li key={p.id} layout exit={{ opacity: 0, x: -60, height: 0 }} className="glow-border flex gap-4 rounded-lg bg-card p-4">
                    <Link href={`/products/${p.slug}`} className="relative h-24 w-28 shrink-0 overflow-hidden rounded-md sm:h-28 sm:w-36"><Image src={p.images[0]} alt={p.name} fill sizes="150px" className="object-cover" /></Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <Link href={`/products/${p.slug}`} className="font-display truncate text-lg font-semibold uppercase hover:text-accent">{p.name}</Link>
                      <p className="text-xs text-mute">{p.brand} {p.model} · {p.engineCode} · {p.partNumber}</p>
                      <p className="mt-1 text-sm text-accent">{formatPrice(p.price)}{p.price != null && <span className="text-[10px] text-mute"> · demo</span>}</p>
                      <div className="mt-auto flex items-center justify-between pt-3">
                        <div className="flex items-center rounded-sm border border-line">
                          <button onClick={() => setQty(p.id, qty - 1)} aria-label="Decrease quantity" className="flex h-9 w-9 items-center justify-center hover:text-accent"><Minus size={14} /></button>
                          <span className="w-8 text-center text-sm font-semibold">{qty}</span>
                          <button onClick={() => setQty(p.id, qty + 1)} aria-label="Increase quantity" className="flex h-9 w-9 items-center justify-center hover:text-accent"><Plus size={14} /></button>
                        </div>
                        <button onClick={() => removeFromCart(p.id)} aria-label={`Remove ${p.name}`} className="flex items-center gap-1 text-xs uppercase tracking-wider text-mute hover:text-red-400"><Trash2 size={15} /> Remove</button>
                      </div>
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            <aside className="glow-border h-fit rounded-xl bg-card p-6 lg:sticky lg:top-28">
              <h2 className="font-display text-xl font-semibold uppercase">Summary</h2>
              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between"><dt className="text-mute">Items</dt><dd>{lines.reduce((n, l) => n + l.qty, 0)}</dd></div>
                <div className="flex justify-between"><dt className="text-mute">Demo subtotal</dt><dd className="font-display text-xl text-accent">₹{total.toLocaleString("en-IN")}</dd></div>
              </dl>
              {unpriced > 0 && <p className="mt-2 text-xs text-mute">{unpriced} item(s) are “price on request” and not included.</p>}
              <p className="mt-4 rounded bg-accent/10 p-3 text-xs text-silver">Demo only. No payment or order is processed online. Final price and availability are confirmed by the shop.</p>
              <div className="mt-5 flex flex-col gap-3">
                <Button href={waLink(message)} variant="whatsapp"><MessageCircle size={15} /> Send Cart on WhatsApp</Button>
                <Button href="/contact" variant="secondary">Contact the Shop</Button>
                <button onClick={clearCart} className="text-xs uppercase tracking-widest text-mute hover:text-red-400">Clear cart</button>
              </div>
            </aside>
          </div>
        )}
      </section>
    </>
  );
}
