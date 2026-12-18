import crypto from "crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE =
  process.env.NODE_ENV === "production" ? "__Host-chr_session" : "chr_session";

export interface SessionPayload {
  sub: string;
  name: string;
  mobile: string;
  email?: string;
  role: "customer" | "admin";
  iat: number;
  jti: string;
  exp: number;
}

const EPHEMERAL_FALLBACK = crypto.randomBytes(32).toString("hex");
let warnedMissingSecret = false;

const getSecret = () => {
  const configured = process.env.SESSION_SECRET || process.env.ADMIN_SECRET;
  if (configured && configured.trim().length >= 16) {
    return configured.trim();
  }
  if (process.env.NODE_ENV === "production") {
    if (!warnedMissingSecret) {
      warnedMissingSecret = true;
      console.warn(
        "[auth] SESSION_SECRET is missing or too short; using ephemeral CSPRNG session key."
      );
    }
    return EPHEMERAL_FALLBACK;
  }
  return configured?.trim() || "chamunda-head-reparing-local-session-key-v1";
};

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  if (!password || !stored || !stored.includes(":")) return false;
  const [salt, expected] = stored.split(":");
  if (!salt || !expected) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expectedBuf = Buffer.from(expected, "hex");
    if (derived.length !== expectedBuf.length) return false;
    return crypto.timingSafeEqual(derived, expectedBuf);
  } catch {
    return false;
  }
}

export function createSessionToken(
  user: Omit<SessionPayload, "exp" | "iat" | "jti">,
  ttlDays = 14
): string {
  const now = Date.now();
  const payload: SessionPayload = {
    ...user,
    iat: now,
    jti: crypto.randomUUID(),
    exp: now + ttlDays * 24 * 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", getSecret()).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string | undefined | null): SessionPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expected = crypto.createHmac("sha256", getSecret()).update(encoded).digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as SessionPayload;
    if (
      !parsed ||
      typeof parsed.sub !== "string" ||
      !parsed.sub ||
      (parsed.role !== "customer" && parsed.role !== "admin") ||
      typeof parsed.exp !== "number" ||
      parsed.exp < Date.now()
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<SessionPayload | null> {
  const jar = await cookies();
  return verifySessionToken(jar.get(SESSION_COOKIE)?.value);
}
