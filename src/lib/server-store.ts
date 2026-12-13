import fs from "fs/promises";
import os from "os";
import path from "path";
import { eq } from "drizzle-orm";
import { db, pool } from "@/db";
import { siteStoreState } from "@/db/schema";
import { createDefaultSnapshot, type SiteDataSnapshot } from "@/lib/site-defaults";
import { hashPassword, verifyPassword } from "@/lib/server-auth";

export interface ServerUserRecord {
  id: string;
  name: string;
  mobile: string;
  email?: string;
  role: "customer" | "admin";
  passwordHash: string;
  createdAt: string;
}

interface PersistedEnvelope {
  site: SiteDataSnapshot;
  users: ServerUserRecord[];
}

const STORE_KEY = "chamunda_site_v1";

function defaultUsers(): ServerUserRecord[] {
  const adminPassword = process.env.ADMIN_PASSWORD || "admin@123";
  return [
    {
      id: "usr-admin",
      name: "Chamunda Admin",
      mobile: "9825035374",
      email: "admin@chamundahead.in",
      role: "admin",
      passwordHash: hashPassword(adminPassword),
      createdAt: "2026-01-01T00:00:00.000Z",
    },
    {
      id: "usr-demo-customer",
      name: "Demo Customer",
      mobile: "9825035374",
      email: "demo@chamundahead.in",
      role: "customer",
      passwordHash: hashPassword("chamunda123"),
      createdAt: "2026-01-01T00:00:00.000Z",
    },
  ];
}

function createInitialEnvelope(): PersistedEnvelope {
  return {
    site: createDefaultSnapshot(),
    users: defaultUsers(),
  };
}

function mergeWithDefaults(raw: Partial<PersistedEnvelope>): PersistedEnvelope {
  const def = createDefaultSnapshot();
  const s = raw.site ?? ({} as Partial<SiteDataSnapshot>);
  return {
    site: {
      products: Array.isArray(s.products) ? s.products : def.products,
      services: Array.isArray(s.services) ? s.services : def.services,
      gallery: Array.isArray(s.gallery) ? s.gallery : def.gallery,
      beforeAfter: s.beforeAfter ?? def.beforeAfter,
      reviews: Array.isArray(s.reviews) ? s.reviews : def.reviews,
      tracking: Array.isArray(s.tracking) ? s.tracking : def.tracking,
      enquiries: Array.isArray(s.enquiries) ? s.enquiries : def.enquiries,
      messages: Array.isArray(s.messages) ? s.messages : def.messages,
      orders: Array.isArray(s.orders) ? s.orders : def.orders,
      business: s.business ? { ...def.business, ...s.business } : def.business,
      hero: s.hero ? { ...def.hero, ...s.hero } : def.hero,
    },
    users: Array.isArray(raw.users) && raw.users.length > 0 ? raw.users : defaultUsers(),
  };
}

const g = globalThis as typeof globalThis & {
  __chrMemEnvelope?: PersistedEnvelope;
  __chrTableReady?: boolean;
};

async function ensurePgTable() {
  if (!pool || g.__chrTableReady) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS site_store_state (
      key TEXT PRIMARY KEY,
      data JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  g.__chrTableReady = true;
}

function getCandidateFiles(): string[] {
  return [
    path.join(process.cwd(), ".data", "chamunda-store.json"),
    path.join(os.tmpdir(), "chamunda-store.json"),
  ];
}

async function readEnvelope(): Promise<PersistedEnvelope> {
  if (db) {
    try {
      await ensurePgTable();
      const rows = await db
        .select()
        .from(siteStoreState)
        .where(eq(siteStoreState.key, STORE_KEY))
        .limit(1);
      if (rows[0]?.data) {
        const merged = mergeWithDefaults(rows[0].data as Partial<PersistedEnvelope>);
        g.__chrMemEnvelope = merged;
        return merged;
      }
      const fresh = createInitialEnvelope();
      await db
        .insert(siteStoreState)
        .values({ key: STORE_KEY, data: fresh })
        .onConflictDoUpdate({
          target: siteStoreState.key,
          set: { data: fresh, updatedAt: new Date() },
        });
      g.__chrMemEnvelope = fresh;
      return fresh;
    } catch {
      // Fallback gracefully if DB connection drops
    }
  }

  for (const file of getCandidateFiles()) {
    try {
      const text = await fs.readFile(file, "utf8");
      const merged = mergeWithDefaults(JSON.parse(text) as Partial<PersistedEnvelope>);
      g.__chrMemEnvelope = merged;
      return merged;
    } catch {
      // Try next file location
    }
  }

  if (g.__chrMemEnvelope) return g.__chrMemEnvelope;
  const fresh = createInitialEnvelope();
  await writeEnvelope(fresh);
  return fresh;
}

async function writeEnvelope(env: PersistedEnvelope): Promise<void> {
  g.__chrMemEnvelope = env;

  if (db) {
    try {
      await ensurePgTable();
      await db
        .insert(siteStoreState)
        .values({ key: STORE_KEY, data: env })
        .onConflictDoUpdate({
          target: siteStoreState.key,
          set: { data: env, updatedAt: new Date() },
        });
      return;
    } catch {
      // Fallback to file storage
    }
  }

  for (const file of getCandidateFiles()) {
    try {
      await fs.mkdir(path.dirname(file), { recursive: true });
      await fs.writeFile(file, JSON.stringify(env, null, 2), "utf8");
      return;
    } catch {
      // Read-only cwd on serverless -> fall through to os.tmpdir()
    }
  }
}

export async function getPublicSiteData() {
  const env = await readEnvelope();
  const { enquiries, messages, orders, ...publicSite } = env.site;
  void enquiries;
  void messages;
  void orders;
  return publicSite;
}

export async function getFullSiteData(): Promise<SiteDataSnapshot> {
  const env = await readEnvelope();
  return env.site;
}

export async function updateSiteData(
  updater: (current: SiteDataSnapshot) => SiteDataSnapshot,
): Promise<SiteDataSnapshot> {
  const env = await readEnvelope();
  const nextSite = updater(env.site);
  await writeEnvelope({ ...env, site: nextSite });
  return nextSite;
}

export async function authenticateServerUser(
  identifier: string,
  password: string,
): Promise<{ ok: true; user: ServerUserRecord } | { ok: false; error: string }> {
  const env = await readEnvelope();
  const key = identifier.trim().toLowerCase();

  // Check admin shortcut / credentials
  const adminUser = env.users.find((u) => u.role === "admin");
  if (
    adminUser &&
    (key === "admin" || key === adminUser.email?.toLowerCase() || key === adminUser.mobile) &&
    verifyPassword(password, adminUser.passwordHash)
  ) {
    return { ok: true, user: adminUser };
  }

  const customer = env.users.find(
    (u) =>
      u.role === "customer" &&
      (u.mobile === key || (u.email && u.email.toLowerCase() === key)),
  );
  if (customer) {
    if (!verifyPassword(password, customer.passwordHash)) {
      return { ok: false, error: "Incorrect password for this account." };
    }
    return { ok: true, user: customer };
  }

  return {
    ok: false,
    error: "Account not found. Create an account or use the demo credentials.",
  };
}

export async function registerServerUser(input: {
  name: string;
  mobile: string;
  email?: string;
  password: string;
}): Promise<{ ok: true; user: ServerUserRecord } | { ok: false; error: string }> {
  const env = await readEnvelope();
  const mobile = input.mobile.trim();
  const email = input.email?.trim().toLowerCase() || undefined;

  const exists = env.users.some(
    (u) =>
      u.role === "customer" &&
      (u.mobile === mobile || (email && u.email?.toLowerCase() === email)),
  );
  if (exists) {
    return { ok: false, error: "An account with this mobile or email already exists." };
  }

  const created: ServerUserRecord = {
    id: `usr-${Date.now().toString(36)}`,
    name: input.name.trim(),
    mobile,
    email,
    role: "customer",
    passwordHash: hashPassword(input.password),
    createdAt: new Date().toISOString(),
  };

  await writeEnvelope({
    ...env,
    users: [...env.users, created],
  });

  return { ok: true, user: created };
}
