import { contactSchema } from "@/lib/schemas";
import {
  assertSameOrigin,
  checkRateLimit,
  getClientIp,
  noStoreJson,
  rateLimitResponse,
} from "@/lib/security";
import { createMessageRecord } from "@/lib/server-store";

export async function POST(req: Request) {
  const csrfError = assertSameOrigin(req);
  if (csrfError) return csrfError;

  const ip = getClientIp(req);
  const ipLimit = checkRateLimit({
    key: `contact-ip:${ip}`,
    limit: 12,
    windowMs: 15 * 60 * 1000,
  });
  if (!ipLimit.allowed) {
    return rateLimitResponse(
      ipLimit.retryAfterSec,
      `Too many contact requests submitted. Please wait ${ipLimit.retryAfterSec}s.`,
    );
  }

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return noStoreJson({ error: "Invalid request payload" }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(raw);
  if (!parsed.success) {
    return noStoreJson(
      { error: parsed.error.issues[0]?.message ?? "Validation failed" },
      { status: 400 },
    );
  }

  const id = `msg-${Date.now().toString(36)}`;
  await createMessageRecord({
    ...parsed.data,
    id,
    status: "new",
    createdAt: new Date().toISOString(),
  });

  return noStoreJson({ ok: true, id });
}
