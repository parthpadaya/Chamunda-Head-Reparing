"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Loader2, Search } from "lucide-react";
import { lookupRepair } from "@/lib/enquiries";
import { TRACKING_STAGES } from "@/data/gallery";
import { useSiteStore } from "@/store/site";
import type { TrackingRecord } from "@/types";
import { inputCls } from "./Field";
import { Button } from "@/components/common/Button";

export function TrackingForm() {
  const sp = useSearchParams();
  const initialRef = sp.get("ref") ?? "";
  const trackingList = useSiteStore((s) => s.tracking);
  const [ref, setRef] = useState(initialRef);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TrackingRecord | null>(null);
  const [error, setError] = useState("");

  const search = async (value = ref) => {
    if (!value.trim()) {
      setError("Please enter a repair reference number.");
      setResult(null);
      return;
    }
    setError("");
    setResult(null);
    setLoading(true);
    try {
      const r = await lookupRepair(value);
      if (r) setResult(r);
      else setError("No repair record found for that reference. Please check the code or contact the workshop.");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!initialRef) return;
    let active = true;
    void lookupRepair(initialRef).then((r) => {
      if (!active) return;
      if (r) setResult(r);
      else setError("No repair record found for that reference.");
    });
    return () => {
      active = false;
    };
  }, [initialRef]);

  return (
    <div className="mx-auto max-w-3xl">
      <form onSubmit={(e) => { e.preventDefault(); void search(); }} className="glow-border rounded-xl bg-card p-6 sm:p-8">
        <label htmlFor="ref" className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.18em] text-silver">
          Repair Reference Number
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            id="ref"
            value={ref}
            onChange={(e) => setRef(e.target.value)}
            placeholder="e.g. CHR-DEMO-1001"
            className={inputCls}
          />
          <Button type="submit" disabled={loading}>
            {loading ? <Loader2 size={15} className="animate-spin" /> : <Search size={15} />} Track
          </Button>
        </div>
        {trackingList.length > 0 && (
          <p className="mt-3 text-xs text-mute">
            Active references:{" "}
            {trackingList.slice(0, 5).map((d) => (
              <button
                type="button"
                key={d.reference}
                onClick={() => {
                  setRef(d.reference);
                  void search(d.reference);
                }}
                className="mr-3 text-accent hover:underline"
              >
                {d.reference}
              </button>
            ))}
          </p>
        )}
        {error && <p role="alert" className="mt-4 text-sm text-red-400">{error}</p>}
      </form>

      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="glow-border mt-8 rounded-xl bg-card p-6 sm:p-8"
            aria-live="polite"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-display text-2xl font-bold text-accent">{result.reference}</p>
                <p className="text-sm text-silver">{result.vehicle} · {result.service}</p>
              </div>
              <span className="rounded-full border border-line px-3 py-1 text-[10px] uppercase tracking-widest text-mute">
                {result.updated}
              </span>
            </div>
            <ol className="mt-8 space-y-0">
              {TRACKING_STAGES.map((s, i) => {
                const state = i < result.stage ? "done" : i === result.stage ? "current" : "todo";
                return (
                  <motion.li
                    key={s}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="relative flex gap-4 pb-7 last:pb-0"
                  >
                    {i < TRACKING_STAGES.length - 1 && (
                      <span className={`absolute left-[15px] top-8 h-[calc(100%-2rem)] w-[2px] ${state === "done" ? "bg-accent" : "bg-line"}`} />
                    )}
                    <span
                      className={`z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold ${
                        state === "done"
                          ? "border-accent bg-accent text-ink"
                          : state === "current"
                            ? "pulse-dot border-accent text-accent"
                            : "border-line text-mute"
                      }`}
                    >
                      {state === "done" ? <Check size={14} /> : i + 1}
                    </span>
                    <div>
                      <p className={`font-display text-lg uppercase ${state === "todo" ? "text-mute" : "text-white"}`}>{s}</p>
                      {state === "current" && <p className="text-xs text-accent2">Current stage</p>}
                    </div>
                  </motion.li>
                );
              })}
            </ol>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
