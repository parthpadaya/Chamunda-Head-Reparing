"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Loader2, MessageCircle, Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { PageHero } from "@/components/common/PageHero";
import { Button } from "@/components/common/Button";
import { Field, inputCls } from "@/components/forms/Field";
import { formatPrice } from "@/data/products";
import { orderSchema, type OrderValues } from "@/lib/schemas";
import { useShop } from "@/store/shop";
import { useAuth } from "@/store/auth";
import { useNotifications } from "@/store/notifications";
import { buildWaUrl, useSiteStore, type OrderRecord } from "@/store/site";

export function CartView() {
  const { cart, setQty, removeFromCart, clearCart, hydrated } = useShop();
  const user = useAuth((s) => s.user);
  const products = useSiteStore((s) => s.products);
  const phone = useSiteStore((s) => s.business.phone);
  const addOrder = useSiteStore((s) => s.addOrder);

  const [placedOrder, setPlacedOrder] = useState<OrderRecord | null>(null);
  const [submitError, setSubmitError] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<OrderValues>({
    resolver: zodResolver(orderSchema),
    mode: "onTouched",
    defaultValues: {
      name: user?.name ?? "",
      mobile: user?.mobile ?? "",
      address: "",
      fulfillment: "workshop-pickup",
      notes: "",
    },
  });

  useEffect(() => {
    if (user?.name && !getValues("name")) {
      setValue("name", user.name);
    }
    if (user?.mobile && !getValues("mobile")) {
      setValue("mobile", user.mobile);
    }
  }, [user, getValues, setValue]);

  const lines = cart
    .map((l) => ({ ...l, p: products.find((x) => x.id === l.id) }))
    .filter((l): l is typeof l & { p: NonNullable<typeof l.p> } => Boolean(l.p));
  const priced = lines.filter((l) => l.p.price != null);
  const total = priced.reduce((s, l) => s + (l.p.price ?? 0) * l.qty, 0);
  const unpriced = lines.length - priced.length;

  const message = `Hello Chamunda Head Reparing, I would like to enquire about these items from my website cart:\n${lines.map((l) => `• ${l.p.name} (${l.p.partNumber}) × ${l.qty}`).join("\n")}\nPlease confirm availability, compatibility and price.`;

  const placeOrder = async (values: OrderValues) => {
    setSubmitError("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          items: lines.map((l) => ({ id: l.p.id, qty: l.qty })),
        }),
      });
      const data = (await res.json()) as { ok?: boolean; order?: OrderRecord; error?: string };
      if (!res.ok || !data.order) {
        setSubmitError(data.error ?? "Unable to place order. Please try again.");
        return;
      }
      addOrder(data.order);
      setPlacedOrder(data.order);
      clearCart();
      useNotifications.getState().pushToast({
        category: "order",
        title: `Order ${data.order.reference} Sent`,
        message: "Your order request was sent to Chamunda Head Reparing admin panel.",
        href: "/login",
      });
      void useNotifications.getState().syncNotifications();
    } catch {
      setSubmitError("Network error while placing order. Please try again.");
    }
  };

  if (placedOrder) {
    const waOrderMsg = `Hello Chamunda Head Reparing, I placed order ${placedOrder.reference}.\nName: ${placedOrder.name} (${placedOrder.mobile})${placedOrder.address ? `\nAddress: ${placedOrder.address}` : ""}\nItems:\n${placedOrder.items.map((i) => `• ${i.name} (${i.partNumber}) × ${i.qty}`).join("\n")}`;
    return (
      <>
        <PageHero eyebrow="Order Confirmed" title={["ORDER PLACED."]} text="Your order request has been sent to the workshop team." crumbs={[{ label: "Cart" }]} />
        <section className="mx-auto max-w-2xl px-5 py-16 sm:px-8">
          <div className="glow-border rounded-2xl bg-card p-8 text-center sm:p-10" role="status">
            <CheckCircle2 className="mx-auto text-accent" size={52} />
            <h2 className="font-display mt-4 text-3xl font-bold uppercase">Order Request Received</h2>
            <p className="mt-2 text-sm text-silver">
              Thank you, {placedOrder.name}. Keep your order reference to track or confirm pickup with the shop.
            </p>
            <div className="mx-auto mt-6 max-w-sm rounded-lg border border-dashed border-accent/60 bg-ink p-4">
              <p className="text-[11px] uppercase tracking-[0.25em] text-mute">Order Reference</p>
              <p className="font-display text-3xl font-bold tracking-wider text-accent">{placedOrder.reference}</p>
            </div>
            <ul className="mt-6 divide-y divide-line rounded-lg border border-line bg-ink text-left text-sm">
              {placedOrder.items.map((it) => (
                <li key={it.productId} className="flex justify-between gap-4 px-4 py-3">
                  <span>{it.name} × {it.qty}</span>
                  <span className="text-accent">{formatPrice(it.unitPrice)}</span>
                </li>
              ))}
            </ul>
            {placedOrder.address && (
              <p className="mt-4 rounded-lg border border-line bg-ink px-4 py-3 text-left text-xs text-silver">
                <strong className="uppercase tracking-wider text-mute">Address:</strong> {placedOrder.address}
              </p>
            )}
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button href={buildWaUrl(phone, waOrderMsg)} variant="whatsapp" size="lg">
                <MessageCircle size={16} /> Confirm on WhatsApp
              </Button>
              <Button href="/products" variant="secondary" size="lg">Continue Shopping</Button>
              {user && <Button href="/login" variant="ghost" size="lg">View My Orders</Button>}
            </div>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHero eyebrow="Cart" title={["YOUR CART."]} text="Submit your order request directly to the workshop or send via WhatsApp." crumbs={[{ label: "Cart" }]} />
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
          <div className="grid gap-8 lg:grid-cols-[1fr_420px]">
            <ul className="space-y-4">
              <AnimatePresence initial={false}>
                {lines.map(({ p, qty }) => (
                  <motion.li key={p.id} layout exit={{ opacity: 0, x: -60, height: 0 }} className="glow-border flex gap-4 rounded-lg bg-card p-4">
                    <Link href={`/products/${p.slug}`} className="relative h-24 w-28 shrink-0 overflow-hidden rounded-md bg-panel sm:h-28 sm:w-36">
                      <Image src={p.images[0]} alt={p.name} fill sizes="150px" className="object-cover" />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <Link href={`/products/${p.slug}`} className="font-display truncate text-lg font-semibold uppercase hover:text-accent">{p.name}</Link>
                      <p className="text-xs text-mute">{p.brand} {p.model} · {p.engineCode} · {p.partNumber}</p>
                      <p className="mt-1 text-sm text-accent">{formatPrice(p.price)}</p>
                      <div className="mt-auto flex items-center justify-between pt-3">
                        <div className="flex items-center rounded-sm border border-line">
                          <button type="button" onClick={() => setQty(p.id, qty - 1)} aria-label="Decrease quantity" className="flex h-9 w-9 items-center justify-center hover:text-accent"><Minus size={14} /></button>
                          <span className="w-8 text-center text-sm font-semibold">{qty}</span>
                          <button type="button" onClick={() => setQty(p.id, qty + 1)} aria-label="Increase quantity" className="flex h-9 w-9 items-center justify-center hover:text-accent"><Plus size={14} /></button>
                        </div>
                        <button type="button" onClick={() => removeFromCart(p.id)} aria-label={`Remove ${p.name}`} className="flex items-center gap-1 text-xs uppercase tracking-wider text-mute hover:text-red-400"><Trash2 size={15} /> Remove</button>
                      </div>
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>

            <aside className="glow-border h-fit rounded-xl bg-card p-6 lg:sticky lg:top-28">
              <h2 className="font-display text-xl font-semibold uppercase">Checkout &amp; Order Request</h2>
              <dl className="mt-4 space-y-2 border-b border-line pb-4 text-sm">
                <div className="flex justify-between"><dt className="text-mute">Items</dt><dd>{lines.reduce((n, l) => n + l.qty, 0)}</dd></div>
                <div className="flex justify-between"><dt className="text-mute">Estimated subtotal</dt><dd className="font-display text-xl text-accent">₹{total.toLocaleString("en-IN")}</dd></div>
              </dl>
              {unpriced > 0 && <p className="mt-2 text-xs text-mute">{unpriced} item(s) are “price on request” and will be confirmed by the shop.</p>}

              <form onSubmit={handleSubmit(placeOrder)} noValidate className="mt-5 space-y-4">
                {submitError && (
                  <p role="alert" className="rounded border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
                    {submitError}
                  </p>
                )}
                <Field label="Your Name" required htmlFor="ord-name" error={errors.name?.message}>
                  <input id="ord-name" className={inputCls} placeholder="Full name" {...register("name")} />
                </Field>
                <Field label="Mobile Number" required htmlFor="ord-mobile" error={errors.mobile?.message}>
                  <input id="ord-mobile" inputMode="numeric" maxLength={10} className={inputCls} placeholder="10-digit mobile" {...register("mobile")} />
                </Field>
                <Field label="Address" required htmlFor="ord-address" error={errors.address?.message}>
                  <textarea id="ord-address" rows={2} className={inputCls} placeholder="House / shop name, street, city & pincode…" {...register("address")} />
                </Field>
                <Field label="Pickup / Delivery" required htmlFor="ord-fulfill" error={errors.fulfillment?.message}>
                  <select id="ord-fulfill" className={inputCls} {...register("fulfillment")}>
                    <option value="workshop-pickup">Workshop Pickup (Gondal)</option>
                    <option value="delivery-enquiry">Request Courier / Transport</option>
                  </select>
                </Field>
                <Field label="Vehicle / Engine Notes" htmlFor="ord-notes" error={errors.notes?.message}>
                  <textarea id="ord-notes" rows={2} className={inputCls} placeholder="Vehicle model, year or fitting notes…" {...register("notes")} />
                </Field>

                <div className="flex flex-col gap-2.5 pt-2">
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? <><Loader2 size={15} className="animate-spin" /> Placing Order…</> : "Place Order Request"}
                  </Button>
                  <Button href={buildWaUrl(phone, message)} variant="whatsapp">
                    <MessageCircle size={15} /> Send Cart on WhatsApp
                  </Button>
                  <button type="button" onClick={clearCart} className="pt-1 text-xs uppercase tracking-widest text-mute hover:text-red-400">
                    Clear cart
                  </button>
                </div>
              </form>
            </aside>
          </div>
        )}
      </section>
    </>
  );
}
