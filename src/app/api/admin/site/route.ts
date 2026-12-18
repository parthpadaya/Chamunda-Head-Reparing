import { assertSameOrigin, noStoreJson } from "@/lib/security";
import { getSessionUser } from "@/lib/server-auth";
import { getFullAdminData, updateSiteData } from "@/lib/server-store";
import { createDefaultSnapshot, type SiteDataSnapshot } from "@/lib/site-defaults";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return noStoreJson({ error: "Admin authentication required" }, { status: 401 });
  }
  const site = await getFullAdminData();
  return noStoreJson(site);
}

export async function PATCH(req: Request) {
  const csrfError = assertSameOrigin(req);
  if (csrfError) return csrfError;

  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return noStoreJson({ error: "Admin authentication required" }, { status: 401 });
  }

  let body: Partial<SiteDataSnapshot> & { reset?: boolean };
  try {
    body = (await req.json()) as Partial<SiteDataSnapshot> & { reset?: boolean };
  } catch {
    return noStoreJson({ error: "Invalid JSON body" }, { status: 400 });
  }

  await updateSiteData((cur) => {
    if (body.reset) {
      return createDefaultSnapshot();
    }
    return {
      products: Array.isArray(body.products) ? body.products : cur.products,
      services: Array.isArray(body.services) ? body.services : cur.services,
      gallery: Array.isArray(body.gallery) ? body.gallery : cur.gallery,
      beforeAfter: body.beforeAfter ?? cur.beforeAfter,
      reviews: Array.isArray(body.reviews) ? body.reviews : cur.reviews,
      tracking: Array.isArray(body.tracking) ? body.tracking : cur.tracking,
      enquiries: Array.isArray(body.enquiries) ? body.enquiries : cur.enquiries,
      messages: Array.isArray(body.messages) ? body.messages : cur.messages,
      orders: Array.isArray(body.orders) ? body.orders : cur.orders,
      business: body.business ? { ...cur.business, ...body.business } : cur.business,
      hero: body.hero ? { ...cur.hero, ...body.hero } : cur.hero,
    };
  });

  const full = await getFullAdminData();
  return noStoreJson(full);
}
