import { getPublicSiteData } from "@/lib/server-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const site = await getPublicSiteData();
  return Response.json(site);
}
