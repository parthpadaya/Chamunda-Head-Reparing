import { noStoreJson } from "@/lib/security";
import { getSessionUser } from "@/lib/server-auth";
import { getFullSiteData } from "@/lib/server-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getSessionUser();
  if (!session) {
    return noStoreJson({ error: "Not signed in" }, { status: 401 });
  }

  const site = await getFullSiteData();
  const orders = site.orders.filter((o) => o.mobile === session.mobile);
  const enquiries = site.enquiries.filter((e) => e.mobile === session.mobile);
  const refs = new Set(enquiries.map((e) => e.reference.toUpperCase()));
  const tracking = site.tracking.filter((t) => refs.has(t.reference.toUpperCase()));

  return noStoreJson({ orders, enquiries, tracking });
}
