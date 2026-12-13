import type { RepairFormValues } from "./schemas";
import type { TrackingRecord } from "@/types";
import { useSiteStore } from "@/store/site";

export interface EnquiryResult {
  reference: string;
  demo: false;
}

export async function submitRepairEnquiry(
  values: RepairFormValues,
  files: File[],
): Promise<EnquiryResult> {
  const fileNames = files.map((f) => f.name);
  const res = await fetch("/api/enquiries", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...values, fileNames }),
  });

  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error ?? "Failed to submit enquiry.");
  }

  const data = (await res.json()) as { reference: string };
  useSiteStore.getState().addEnquiry(values, fileNames, data.reference);
  return { reference: data.reference, demo: false };
}

export async function lookupRepair(reference: string): Promise<TrackingRecord | null> {
  const ref = reference.trim().toUpperCase();
  if (!ref) return null;
  try {
    const res = await fetch(`/api/tracking?ref=${encodeURIComponent(ref)}`, {
      cache: "no-store",
    });
    if (res.ok) {
      const data = (await res.json()) as { record: TrackingRecord | null };
      if (data.record) return data.record;
    }
  } catch {
    // Fallback to local store if offline
  }
  return (
    useSiteStore.getState().tracking.find((t) => t.reference.toUpperCase() === ref) ?? null
  );
}
