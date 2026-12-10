/**
 * BACKEND INTEGRATION POINT
 * -------------------------
 * Replace the body of `submitRepairEnquiry` with a real API call, e.g.
 *   await fetch("/api/enquiries", { method: "POST", body: formData })
 * and `lookupRepair` with a database query. Until then, nothing is sent anywhere.
 */
import type { RepairFormValues } from "./schemas";
import { DEMO_TRACKING } from "@/data/gallery";
import type { TrackingRecord } from "@/types";

export interface EnquiryResult {
  reference: string;
  demo: true;
}

export async function submitRepairEnquiry(_values: RepairFormValues, _files: File[]): Promise<EnquiryResult> {
  void _values;
  void _files;
  await new Promise((r) => setTimeout(r, 1200));
  const reference = `CHR-DEMO-${Math.floor(1000 + Math.random() * 9000)}`;
  return { reference, demo: true };
}

export async function lookupRepair(reference: string): Promise<TrackingRecord | null> {
  await new Promise((r) => setTimeout(r, 700));
  const ref = reference.trim().toUpperCase();
  return DEMO_TRACKING.find((t) => t.reference === ref) ?? null;
}
