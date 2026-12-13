import { getPublicSiteData } from "@/lib/server-store";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const ref = (searchParams.get("ref") ?? "").trim().toUpperCase();
  if (!ref) {
    return Response.json({ error: "Reference number is required." }, { status: 400 });
  }

  const site = await getPublicSiteData();
  const record = site.tracking.find((t) => t.reference.toUpperCase() === ref) ?? null;
  return Response.json({ ok: true, record });
}
