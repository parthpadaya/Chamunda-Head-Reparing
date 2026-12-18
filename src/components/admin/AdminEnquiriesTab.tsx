"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2, MessageCircle, Package, Plus, Trash2, Wrench } from "lucide-react";
import { buildWaUrl, useSiteStore, type OrderRecord, type RepairEnquiryRecord } from "@/store/site";
import { TRACKING_STAGES } from "@/data/gallery";
import { inputCls } from "@/components/forms/Field";
import { Button } from "@/components/common/Button";

export function AdminEnquiriesTab() {
  const orders = useSiteStore((s) => s.orders);
  const enquiries = useSiteStore((s) => s.enquiries);
  const messages = useSiteStore((s) => s.messages);
  const tracking = useSiteStore((s) => s.tracking);
  const updateOrderStatus = useSiteStore((s) => s.updateOrderStatus);
  const deleteOrder = useSiteStore((s) => s.deleteOrder);
  const updateEnquiryStatus = useSiteStore((s) => s.updateEnquiryStatus);
  const convertEnquiryToTracking = useSiteStore((s) => s.convertEnquiryToTracking);
  const deleteEnquiry = useSiteStore((s) => s.deleteEnquiry);
  const updateMessageStatus = useSiteStore((s) => s.updateMessageStatus);
  const deleteMessage = useSiteStore((s) => s.deleteMessage);
  const addTracking = useSiteStore((s) => s.addTracking);
  const updateTracking = useSiteStore((s) => s.updateTracking);
  const deleteTracking = useSiteStore((s) => s.deleteTracking);

  const [newRef, setNewRef] = useState("");
  const [newVeh, setNewVeh] = useState("");
  const [newSrv, setNewSrv] = useState("Cylinder Head Reconditioning");
  const [newNote, setNewNote] = useState("Job received at workshop");

  const handleAddTracking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRef.trim() || !newVeh.trim()) return;
    addTracking({
      reference: newRef.trim().toUpperCase(),
      vehicle: newVeh.trim(),
      service: newSrv.trim() || "Cylinder Head Repair",
      stage: 0,
      updated: newNote.trim() || "Updated by admin",
    });
    setNewRef("");
    setNewVeh("");
  };

  return (
    <div className="space-y-10">
      {/* Customer Orders */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display flex items-center gap-2 text-2xl font-bold uppercase">
            <Package size={22} className="text-accent" /> Customer Orders ({orders.length})
          </h3>
          <span className="text-xs text-mute">Cart checkouts from /cart appear here</span>
        </div>
        {orders.length === 0 ? (
          <div className="rounded-xl border border-line bg-card p-6 text-sm text-mute">
            No orders placed yet. Add items to Cart and submit an order request to see it here.
          </div>
        ) : (
          <div className="grid gap-4">
            {orders.map((ord) => (
              <div key={ord.id} className="glow-border rounded-xl bg-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-sm bg-accent px-2 py-0.5 font-display text-xs font-bold uppercase text-ink">
                        {ord.reference}
                      </span>
                      <span className="text-sm font-semibold text-white">{ord.name}</span>
                      <span className="text-xs text-mute">· +91 {ord.mobile}</span>
                      <span className="rounded-full border border-line px-2 py-0.5 text-[10px] uppercase text-silver">
                        {ord.fulfillment === "workshop-pickup" ? "Workshop Pickup" : "Delivery Enquiry"}
                      </span>
                    </div>
                    <ul className="mt-2 space-y-1 text-sm text-silver">
                      {ord.items.map((it) => (
                        <li key={it.productId}>
                          • {it.name} ({it.partNumber}) × <strong>{it.qty}</strong>
                        </li>
                      ))}
                    </ul>
                    {ord.address && (
                      <p className="mt-2 text-xs text-silver">
                        <strong className="text-mute">Address:</strong> {ord.address}
                      </p>
                    )}
                    <p className="mt-1.5 text-xs text-accent2">
                      Estimated subtotal: ₹{ord.subtotal.toLocaleString("en-IN")}
                      {ord.notes ? ` · Note: ${ord.notes}` : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={ord.status}
                      aria-label={`Status for ${ord.reference}`}
                      onChange={(e) => updateOrderStatus(ord.id, e.target.value as OrderRecord["status"])}
                      className="rounded-sm border border-line bg-ink px-3 py-2 text-xs text-white outline-none focus:border-accent"
                    >
                      <option value="new">New</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="ready">Ready for Pickup</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                    <Button
                      href={buildWaUrl(ord.mobile, `Hello ${ord.name}, regarding your Chamunda Head Reparing order ${ord.reference}: `)}
                      variant="whatsapp"
                      size="sm"
                    >
                      <MessageCircle size={13} /> WhatsApp
                    </Button>
                    <button
                      type="button"
                      onClick={() => deleteOrder(ord.id)}
                      aria-label={`Delete order ${ord.reference}`}
                      className="rounded p-2 text-mute hover:bg-red-500/10 hover:text-red-400"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Repair Enquiries */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-2xl font-bold uppercase">
            Repair Enquiries ({enquiries.length})
          </h3>
          <span className="text-xs text-mute">Submissions from the Home &amp; /repair-enquiry forms</span>
        </div>
        {enquiries.length === 0 ? (
          <div className="rounded-xl border border-line bg-card p-6 text-sm text-mute">
            No repair enquiries submitted yet. Submit the Repair Quote Form on the Home page or /repair-enquiry to test it live.
          </div>
        ) : (
          <div className="grid gap-4">
            {enquiries.map((enq) => (
              <div key={enq.id} className="glow-border rounded-xl bg-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-sm bg-accent px-2 py-0.5 font-display text-xs font-bold uppercase text-ink">
                        {enq.reference}
                      </span>
                      <span className="text-sm font-semibold text-white">{enq.name}</span>
                      <span className="text-xs text-mute">· +91 {enq.mobile}</span>
                    </div>
                    <p className="mt-2 text-sm text-silver">
                      <strong>{enq.brand} {enq.model}</strong> ({enq.year}, {enq.vehicleType === "car" ? "Car" : "Diesel"} · Engine: {enq.engineModel}) —{" "}
                      <span className="text-accent2">{enq.service}</span>
                    </p>
                    <p className="mt-2 text-sm text-mute">{enq.problem}</p>
                    {enq.fileNames.length > 0 && (
                      <p className="mt-1 text-xs text-silver">Photos: {enq.fileNames.join(", ")}</p>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={enq.status}
                      aria-label={`Status for ${enq.reference}`}
                      onChange={(e) => updateEnquiryStatus(enq.id, e.target.value as RepairEnquiryRecord["status"])}
                      className="rounded-sm border border-line bg-ink px-3 py-2 text-xs text-white outline-none focus:border-accent"
                    >
                      <option value="new">New</option>
                      <option value="reviewed">Reviewed</option>
                      <option value="quoted">Quoted</option>
                      <option value="in-tracking">In Tracking</option>
                    </select>
                    {enq.status !== "in-tracking" && (
                      <Button size="sm" onClick={() => convertEnquiryToTracking(enq.id)}>
                        <Wrench size={13} /> Move to Tracking
                      </Button>
                    )}
                    <Button
                      href={buildWaUrl(enq.mobile, `Hello ${enq.name}, regarding your Chamunda Head Reparing enquiry (${enq.reference}) for ${enq.brand} ${enq.model}: `)}
                      variant="whatsapp"
                      size="sm"
                    >
                      <MessageCircle size={13} /> WhatsApp
                    </Button>
                    <button
                      type="button"
                      onClick={() => deleteEnquiry(enq.id)}
                      aria-label="Delete enquiry"
                      className="rounded p-2 text-mute hover:bg-red-500/10 hover:text-red-400"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Contact Messages */}
      <section className="space-y-4">
        <h3 className="font-display text-2xl font-bold uppercase">
          Contact Messages ({messages.length})
        </h3>
        {messages.length === 0 ? (
          <div className="rounded-xl border border-line bg-card p-6 text-sm text-mute">
            No contact messages submitted yet.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {messages.map((m) => (
              <div key={m.id} className="glow-border flex flex-col justify-between rounded-xl bg-card p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-white">{m.name} · +91 {m.mobile}</p>
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${m.status === "resolved" ? "bg-emerald-500/20 text-emerald-300" : "bg-accent/20 text-accent"}`}>
                      {m.status}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-silver">{m.message}</p>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-3">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => updateMessageStatus(m.id, m.status === "resolved" ? "new" : "resolved")}
                  >
                    <CheckCircle2 size={13} /> {m.status === "resolved" ? "Reopen" : "Mark Resolved"}
                  </Button>
                  <Button href={buildWaUrl(m.mobile, `Hello ${m.name}, thank you for contacting Chamunda Head Reparing. `)} variant="whatsapp" size="sm">
                    <MessageCircle size={13} /> Reply
                  </Button>
                  <button
                    type="button"
                    onClick={() => deleteMessage(m.id)}
                    aria-label="Delete message"
                    className="ml-auto rounded p-2 text-mute hover:bg-red-500/10 hover:text-red-400"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Repair Tracking Jobs */}
      <section className="space-y-4">
        <h3 className="font-display text-2xl font-bold uppercase">
          Repair Tracking Jobs ({tracking.length})
        </h3>

        <form onSubmit={handleAddTracking} className="glow-border grid gap-3 rounded-xl bg-panel p-5 sm:grid-cols-4">
          <input required value={newRef} onChange={(e) => setNewRef(e.target.value)} placeholder="Ref e.g. CHR-1004" className={inputCls} />
          <input required value={newVeh} onChange={(e) => setNewVeh(e.target.value)} placeholder="Vehicle e.g. Swift 1.3 DDiS" className={inputCls} />
          <input value={newSrv} onChange={(e) => setNewSrv(e.target.value)} placeholder="Service" className={inputCls} />
          <div className="flex gap-2">
            <input value={newNote} onChange={(e) => setNewNote(e.target.value)} placeholder="Status note" className={inputCls} />
            <Button type="submit" size="sm"><Plus size={15} /> Add</Button>
          </div>
        </form>

        <div className="space-y-3">
          {tracking.map((t) => (
            <div key={t.reference} className="glow-border rounded-xl bg-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="font-display text-xl font-bold text-accent">{t.reference}</span>
                  <span className="ml-3 text-sm font-semibold text-white">{t.vehicle}</span>
                  <p className="text-xs text-mute">{t.service} · {t.updated}</p>
                </div>
                <div className="flex items-center gap-2">
                  {t.stage < TRACKING_STAGES.length - 1 && (
                    <Button
                      size="sm"
                      onClick={() =>
                        updateTracking(t.reference, {
                          stage: t.stage + 1,
                          updated: `Moved to ${TRACKING_STAGES[t.stage + 1]}`,
                        })
                      }
                    >
                      Next Stage <ArrowRight size={13} />
                    </Button>
                  )}
                  <button
                    type="button"
                    onClick={() => deleteTracking(t.reference)}
                    aria-label={`Delete ${t.reference}`}
                    className="rounded p-2 text-mute hover:bg-red-500/10 hover:text-red-400"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {TRACKING_STAGES.map((st, idx) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => updateTracking(t.reference, { stage: idx, updated: `Stage: ${st}` })}
                    className={`rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-wider transition ${
                      idx === t.stage
                        ? "border-accent bg-accent text-ink"
                        : idx < t.stage
                          ? "border-accent/40 bg-accent/15 text-accent2"
                          : "border-line bg-ink text-mute hover:border-accent"
                    }`}
                  >
                    {idx + 1}. {st}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
