import {
  checkRateLimit,
  getClientIp,
  noStoreJson,
  rateLimitResponse,
  sanitizeText,
} from "@/lib/security";
import { getPublicSiteData } from "@/lib/server-store";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const ip = getClientIp(req);
  const ipLimit = checkRateLimit({
    key: `tracking-ip:${ip}`,
    limit: 60,
    windowMs: 60 * 1000,
  });
  if (!ipLimit.allowed) {
    return rateLimitResponse(ipLimit.retryAfterSec);
  }

  const { searchParams } = new URL(req.url);
  const ref = sanitizeText(searchParams.get("ref") ?? "").slice(0, 40).toUpperCase();
  if (!ref) {
    return noStoreJson({ error: "Reference number is required." }, { status: 400 });
  }

  const site = await getPublicSiteData();
  const record = site.tracking.find((t) => t.reference.toUpperCase() === ref) ?? null;
  return noStoreJson({ ok: true, record });
}
