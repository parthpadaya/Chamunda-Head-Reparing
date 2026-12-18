import { cookies } from "next/headers";
import {
  assertSameOrigin,
  checkRateLimit,
  clearRateLimit,
  getClientIp,
  noStoreJson,
  rateLimitResponse,
} from "@/lib/security";
import { createSessionToken, SESSION_COOKIE } from "@/lib/server-auth";
import { authenticateServerUser } from "@/lib/server-store";

export async function POST(req: Request) {
  const csrfError = assertSameOrigin(req);
  if (csrfError) return csrfError;

  const ip = getClientIp(req);
  const ipLimit = checkRateLimit({
    key: `login-ip:${ip}`,
    limit: 25,
    windowMs: 15 * 60 * 1000,
  });
  if (!ipLimit.allowed) {
    return rateLimitResponse(
      ipLimit.retryAfterSec,
      `Too many login attempts from your network. Wait ${ipLimit.retryAfterSec}s before trying again.`,
    );
  }

  let body: { identifier?: string; password?: string; remember?: boolean };
  try {
    body = (await req.json()) as { identifier?: string; password?: string; remember?: boolean };
  } catch {
    return noStoreJson({ error: "Invalid request" }, { status: 400 });
  }

  const identifier = (body.identifier ?? "").trim().slice(0, 160);
  const password = typeof body.password === "string" ? body.password : "";
  if (!identifier || !password) {
    return noStoreJson({ error: "Identifier and password are required." }, { status: 400 });
  }

  const acctKey = `login-acct:${ip}:${identifier.toLowerCase()}`;
  const acctLimit = checkRateLimit({
    key: acctKey,
    limit: 8,
    windowMs: 15 * 60 * 1000,
  });
  if (!acctLimit.allowed) {
    return rateLimitResponse(
      acctLimit.retryAfterSec,
      `Too many failed attempts for this account. Wait ${acctLimit.retryAfterSec}s before retrying.`,
    );
  }

  const res = await authenticateServerUser(identifier, password, req.headers.get("user-agent"));
  if (!res.ok) {
    return noStoreJson({ error: res.error }, { status: 401 });
  }

  clearRateLimit(acctKey);
  const remember = body.remember !== false;
  const ttlDays = remember ? 14 : 1;

  const token = createSessionToken(
    {
      sub: res.user.id,
      name: res.user.name,
      mobile: res.user.mobile,
      email: res.user.email,
      role: res.user.role,
    },
    ttlDays,
  );

  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    priority: "high",
    maxAge: 60 * 60 * 24 * ttlDays,
  });

  return noStoreJson({
    ok: true,
    user: {
      name: res.user.name,
      mobile: res.user.mobile,
      email: res.user.email,
      role: res.user.role,
      signedInAt: new Date().toISOString(),
    },
  });
}
