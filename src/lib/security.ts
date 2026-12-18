import crypto from "crypto";

interface RateBucket {
  count: number;
  resetAt: number;
}

const g = globalThis as typeof globalThis & {
  __chrRateBuckets?: Map<string, RateBucket>;
};

function getBuckets(): Map<string, RateBucket> {
  if (!g.__chrRateBuckets) {
    g.__chrRateBuckets = new Map<string, RateBucket>();
  }
  return g.__chrRateBuckets;
}

export function sanitizeText(value: string): string {
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
}

export function verifySecretTimingSafe(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a, "utf8").digest();
  const hashB = crypto.createHash("sha256").update(b, "utf8").digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function getClientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 64);
  return "local";
}

export function checkRateLimit(options: {
  key: string;
  limit: number;
  windowMs: number;
}): { allowed: boolean; remaining: number; retryAfterSec: number } {
  const now = Date.now();
  const buckets = getBuckets();

  // Periodic cleanup to keep memory bounded
  if (buckets.size > 2000) {
    for (const [k, b] of buckets.entries()) {
      if (b.resetAt <= now) buckets.delete(k);
    }
  }

  const existing = buckets.get(options.key);
  if (!existing || existing.resetAt <= now) {
    buckets.set(options.key, { count: 1, resetAt: now + options.windowMs });
    return {
      allowed: true,
      remaining: Math.max(0, options.limit - 1),
      retryAfterSec: Math.ceil(options.windowMs / 1000),
    };
  }

  existing.count += 1;
  const remaining = Math.max(0, options.limit - existing.count);
  const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
  return {
    allowed: existing.count <= options.limit,
    remaining,
    retryAfterSec,
  };
}

export function clearRateLimit(key: string): void {
  getBuckets().delete(key);
}

export function rateLimitResponse(retryAfterSec: number, message?: string): Response {
  return noStoreJson(
    {
      error: message ?? `Too many requests. Please wait ${retryAfterSec} seconds and try again.`,
    },
    {
      status: 429,
      headers: { "Retry-After": String(retryAfterSec) },
    },
  );
}

/**
 * Verifies same-origin for browser state-changing requests (CSRF protection).
 * Rejects cross-site Fetch metadata or mismatched Origin/Referer hosts with 403.
 */
export function assertSameOrigin(req: Request): Response | null {
  const fetchSite = req.headers.get("sec-fetch-site");
  if (fetchSite === "cross-site") {
    return noStoreJson({ error: "Cross-site requests are blocked." }, { status: 403 });
  }

  const host = (req.headers.get("x-forwarded-host") || req.headers.get("host") || "").trim().toLowerCase();
  const origin = req.headers.get("origin");
  const referer = req.headers.get("referer");

  if (origin) {
    try {
      const originHost = new URL(origin).host.toLowerCase();
      if (host && originHost !== host) {
        return noStoreJson({ error: "Invalid request origin." }, { status: 403 });
      }
    } catch {
      return noStoreJson({ error: "Malformed request origin." }, { status: 403 });
    }
  } else if (referer) {
    try {
      const refHost = new URL(referer).host.toLowerCase();
      if (host && refHost !== host) {
        return noStoreJson({ error: "Invalid request referer." }, { status: 403 });
      }
    } catch {
      return noStoreJson({ error: "Malformed request referer." }, { status: 403 });
    }
  }

  return null;
}

export function noStoreJson(data: unknown, init?: ResponseInit): Response {
  const headers = new Headers(init?.headers);
  headers.set("Cache-Control", "no-store, private, max-age=0");
  headers.set("Pragma", "no-cache");
  return Response.json(data, { ...init, headers });
}
