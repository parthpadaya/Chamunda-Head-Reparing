import { repairSchema } from "@/lib/schemas";
import {
  assertSameOrigin,
  checkRateLimit,
  getClientIp,
  noStoreJson,
  rateLimitResponse,
  sanitizeText,
} from "@/lib/security";
import { createEnquiryRecord } from "@/lib/server-store";

export async function POST(req: Request) {
  const csrfError = assertSameOrigin(req);
  if (csrfError) return csrfError;

  const ip = getClientIp(req);
  const ipLimit = checkRateLimit({
    key: `enquiry-ip:${ip}`,
    limit: 12,
    windowMs: 15 * 60 * 1000,
  });
  if (!ipLimit.allowed) {
    return rateLimitResponse(
      ipLimit.retryAfterSec,
      `Too many repair enquiries submitted. Please wait ${ipLimit.retryAfterSec}s.`,
    );
  }

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return noStoreJson({ error: "Invalid request payload" }, { status: 400 });
  }

  const body = (raw ?? {}) as Record<string, unknown>;
  const parsed = repairSchema.safeParse(body);
  if (!parsed.success) {
    return noStoreJson(
      { error: parsed.error.issues[0]?.message ?? "Validation failed" },
      { status: 400 },
    );
  }

  const fileNames = Array.isArray(body.fileNames)
    ? body.fileNames
        .filter((x): x is string => typeof x === "string")
        .slice(0, 5)
        .map((x) => sanitizeText(x).slice(0, 140))
        .filter(Boolean)
    : [];

  const reference = `CHR-${Math.floor(100000 + Math.random() * 900000)}`;
  const id = `enq-${Date.now().toString(36)}`;

  await createEnquiryRecord({
    ...parsed.data,
    id,
    reference,
    fileNames,
    status: "new",
    createdAt: new Date().toISOString(),
  });

  return noStoreJson({ ok: true, reference, id });
}
