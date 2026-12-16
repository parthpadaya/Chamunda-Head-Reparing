import fs from "fs/promises";
import os from "os";
import path from "path";
import { desc, eq } from "drizzle-orm";
import { db, pool } from "@/db";
import {
  appUsers,
  contactMessages,
  customerOrders,
  loginEvents,
  repairEnquiries,
  siteStoreState,
} from "@/db/schema";
import {
  createDefaultSnapshot,
  type AdminSiteSnapshot,
  type ContactMessageRecord,
  type LoginEventRecord,
  type OrderRecord,
  type PublicUserSummary,
  type RepairEnquiryRecord,
  type SiteDataSnapshot,
} from "@/lib/site-defaults";
import { hashPassword, verifyPassword } from "@/lib/server-auth";

export interface ServerUserRecord {
  id: string;
  name: string;
  mobile: string;
  email?: string;
  role: "customer" | "admin";
  passwordHash: string;
  loginCount: number;
  lastLoginAt?: string;
  createdAt: string;
}

interface PersistedEnvelope {
  site: SiteDataSnapshot;
  users: ServerUserRecord[];
  loginEvents: LoginEventRecord[];
}

export interface AdminRealtimeEvent {
  type: "order" | "enquiry" | "message" | "user-login" | "user-register" | "site-update";
  summary: string;
  at: string;
}

const STORE_KEY = "chamunda_site_v1";

type Listener = (ev: AdminRealtimeEvent) => void;

const g = globalThis as typeof globalThis & {
  __chrMemEnvelope?: PersistedEnvelope;
  __chrTablesReady?: boolean;
  __chrAdminListeners?: Set<Listener>;
};

function getListeners(): Set<Listener> {
  if (!g.__chrAdminListeners) {
    g.__chrAdminListeners = new Set();
  }
  return g.__chrAdminListeners;
}

export function subscribeAdminEvents(listener: Listener): () => void {
  const set = getListeners();
  set.add(listener);
  return () => {
    set.delete(listener);
  };
}

export function emitAdminEvent(type: AdminRealtimeEvent["type"], summary: string) {
  const ev: AdminRealtimeEvent = { type, summary, at: new Date().toISOString() };
  for (const fn of getListeners()) {
    try {
      fn(ev);
    } catch {
      // Ignore closed stream listeners
    }
  }
}

export function summarizeDevice(ua?: string | null): string {
  if (!ua) return "Unknown Device";
  const osLabel = /Android/i.test(ua)
    ? "Android"
    : /iPhone|iPad|iOS/i.test(ua)
      ? "iOS"
      : /Windows/i.test(ua)
        ? "Windows"
        : /Mac OS/i.test(ua)
          ? "macOS"
          : /Linux/i.test(ua)
            ? "Linux"
            : "Device";
  const browser = /Edg\//i.test(ua)
    ? "Edge"
    : /Chrome\//i.test(ua)
      ? "Chrome"
      : /Firefox\//i.test(ua)
        ? "Firefox"
        : /Safari\//i.test(ua)
          ? "Safari"
          : "Browser";
  return `${osLabel} · ${browser}`;
}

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
      loginCount: 0,
      createdAt: "2026-01-01T00:00:00.000Z",
    },
    {
      id: "usr-demo-customer",
      name: "Demo Customer",
      mobile: "9825035374",
      email: "demo@chamundahead.in",
      role: "customer",
      passwordHash: hashPassword("chamunda123"),
      loginCount: 0,
      createdAt: "2026-01-01T00:00:00.000Z",
    },
  ];
}

function createInitialEnvelope(): PersistedEnvelope {
  return {
    site: createDefaultSnapshot(),
    users: defaultUsers(),
    loginEvents: [],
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
    users:
      Array.isArray(raw.users) && raw.users.length > 0
        ? raw.users.map((u) => ({ ...u, loginCount: u.loginCount ?? 0 }))
        : defaultUsers(),
    loginEvents: Array.isArray(raw.loginEvents) ? raw.loginEvents : [],
  };
}

async function ensurePgTables(): Promise<boolean> {
  if (!pool || !db) return false;
  if (g.__chrTablesReady) return true;

  await pool.query(`
    CREATE TABLE IF NOT EXISTS site_store_state (
      key TEXT PRIMARY KEY,
      data JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS app_users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      mobile TEXT NOT NULL,
      email TEXT,
      role TEXT NOT NULL DEFAULT 'customer',
      password_hash TEXT NOT NULL,
      login_count INTEGER NOT NULL DEFAULT 0,
      last_login_at TEXT,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS login_events (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      mobile TEXT NOT NULL,
      email TEXT,
      role TEXT NOT NULL,
      event_type TEXT NOT NULL,
      device TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS customer_orders (
      id TEXT PRIMARY KEY,
      reference TEXT NOT NULL,
      name TEXT NOT NULL,
      mobile TEXT NOT NULL,
      fulfillment TEXT NOT NULL,
      notes TEXT,
      items JSONB NOT NULL,
      subtotal INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'new',
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS repair_enquiries (
      id TEXT PRIMARY KEY,
      reference TEXT NOT NULL,
      payload JSONB NOT NULL,
      status TEXT NOT NULL DEFAULT 'new',
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS contact_messages (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      mobile TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new',
      created_at TEXT NOT NULL
    );
  `);

  const existingUsers = await db.select().from(appUsers).limit(1);
  if (existingUsers.length === 0) {
    for (const u of defaultUsers()) {
      await db
        .insert(appUsers)
        .values({
          id: u.id,
          name: u.name,
          mobile: u.mobile,
          email: u.email ?? null,
          role: u.role,
          passwordHash: u.passwordHash,
          loginCount: u.loginCount,
          lastLoginAt: u.lastLoginAt ?? null,
          createdAt: u.createdAt,
        })
        .onConflictDoNothing();
    }
  }

  const existingSite = await db
    .select()
    .from(siteStoreState)
    .where(eq(siteStoreState.key, STORE_KEY))
    .limit(1);
  if (existingSite.length === 0) {
    const def = createDefaultSnapshot();
    await db
      .insert(siteStoreState)
      .values({ key: STORE_KEY, data: def })
      .onConflictDoNothing();
  }

  g.__chrTablesReady = true;
  return true;
}

function getCandidateFiles(): string[] {
  return [
    path.join(process.cwd(), ".data", "chamunda-store.json"),
    path.join(os.tmpdir(), "chamunda-store.json"),
  ];
}

async function readFileEnvelope(): Promise<PersistedEnvelope> {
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
  await writeFileEnvelope(fresh);
  return fresh;
}

async function writeFileEnvelope(env: PersistedEnvelope): Promise<void> {
  g.__chrMemEnvelope = env;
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

async function readPgSiteSnapshot(): Promise<SiteDataSnapshot> {
  const def = createDefaultSnapshot();
  if (!db) return def;
  await ensurePgTables();

  const [siteRows, orderRows, enquiryRows, messageRows] = await Promise.all([
    db.select().from(siteStoreState).where(eq(siteStoreState.key, STORE_KEY)).limit(1),
    db.select().from(customerOrders).orderBy(desc(customerOrders.createdAt)),
    db.select().from(repairEnquiries).orderBy(desc(repairEnquiries.createdAt)),
    db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt)),
  ]);

  const s = (siteRows[0]?.data ?? {}) as Partial<SiteDataSnapshot>;
  return {
    products: Array.isArray(s.products) ? s.products : def.products,
    services: Array.isArray(s.services) ? s.services : def.services,
    gallery: Array.isArray(s.gallery) ? s.gallery : def.gallery,
    beforeAfter: s.beforeAfter ?? def.beforeAfter,
    reviews: Array.isArray(s.reviews) ? s.reviews : def.reviews,
    tracking: Array.isArray(s.tracking) ? s.tracking : def.tracking,
    business: s.business ? { ...def.business, ...s.business } : def.business,
    hero: s.hero ? { ...def.hero, ...s.hero } : def.hero,
    orders: orderRows.map((r) => ({
      id: r.id,
      reference: r.reference,
      name: r.name,
      mobile: r.mobile,
      fulfillment: r.fulfillment as OrderRecord["fulfillment"],
      notes: r.notes ?? undefined,
      items: r.items as OrderRecord["items"],
      subtotal: r.subtotal,
      status: r.status as OrderRecord["status"],
      createdAt: r.createdAt,
    })),
    enquiries: enquiryRows.map((r) => ({
      ...(r.payload as RepairEnquiryRecord),
      id: r.id,
      reference: r.reference,
      status: r.status as RepairEnquiryRecord["status"],
      createdAt: r.createdAt,
    })),
    messages: messageRows.map((r) => ({
      id: r.id,
      name: r.name,
      mobile: r.mobile,
      message: r.message,
      status: r.status as ContactMessageRecord["status"],
      createdAt: r.createdAt,
    })),
  };
}

export async function isDatabaseConnected(): Promise<boolean> {
  if (!db) return false;
  try {
    await ensurePgTables();
    return true;
  } catch (err) {
    console.error("[db] PostgreSQL connection check failed:", err);
    return false;
  }
}

export async function getPublicSiteData() {
  if (db) {
    try {
      const site = await readPgSiteSnapshot();
      const { enquiries, messages, orders, ...publicSite } = site;
      void enquiries;
      void messages;
      void orders;
      return publicSite;
    } catch (err) {
      console.error("[db] getFullAdminData PostgreSQL query failed:", err);
    }
  }
  const env = await readFileEnvelope();
  const { enquiries, messages, orders, ...publicSite } = env.site;
  void enquiries;
  void messages;
  void orders;
  return publicSite;
}

export async function getFullSiteData(): Promise<SiteDataSnapshot> {
  if (db) {
    try {
      return await readPgSiteSnapshot();
    } catch (err) {
      console.error("[db] getFullAdminData PostgreSQL query failed:", err);
    }
  }
  const env = await readFileEnvelope();
  return env.site;
}

function toPublicUser(u: ServerUserRecord): PublicUserSummary {
  return {
    id: u.id,
    name: u.name,
    mobile: u.mobile,
    email: u.email,
    role: u.role,
    loginCount: u.loginCount ?? 0,
    lastLoginAt: u.lastLoginAt,
    createdAt: u.createdAt,
  };
}

export async function getFullAdminData(): Promise<AdminSiteSnapshot> {
  if (db) {
    try {
      const site = await readPgSiteSnapshot();
      const [userRows, loginRows] = await Promise.all([
        db.select().from(appUsers).orderBy(desc(appUsers.createdAt)),
        db.select().from(loginEvents).orderBy(desc(loginEvents.createdAt)).limit(100),
      ]);
      return {
        ...site,
        users: userRows.map((u) => ({
          id: u.id,
          name: u.name,
          mobile: u.mobile,
          email: u.email ?? undefined,
          role: (u.role as "customer" | "admin") || "customer",
          loginCount: u.loginCount,
          lastLoginAt: u.lastLoginAt ?? undefined,
          createdAt: u.createdAt,
        })),
        loginEvents: loginRows.map((ev) => ({
          id: ev.id,
          userId: ev.userId,
          name: ev.name,
          mobile: ev.mobile,
          email: ev.email ?? undefined,
          role: (ev.role as "customer" | "admin") || "customer",
          eventType: (ev.eventType as "login" | "register") || "login",
          device: ev.device,
          createdAt: ev.createdAt,
        })),
        dbConnected: true,
      };
    } catch (err) {
      console.error("[db] getFullAdminData PostgreSQL query failed:", err);
    }
  }
  const env = await readFileEnvelope();
  return {
    ...env.site,
    users: env.users.map(toPublicUser),
    loginEvents: env.loginEvents.slice(0, 100),
    dbConnected: false,
  };
}

export async function createOrderRecord(order: OrderRecord): Promise<void> {
  if (db) {
    try {
      await ensurePgTables();
      await db.insert(customerOrders).values({
        id: order.id,
        reference: order.reference,
        name: order.name,
        mobile: order.mobile,
        fulfillment: order.fulfillment,
        notes: order.notes ?? null,
        items: order.items,
        subtotal: order.subtotal,
        status: order.status,
        createdAt: order.createdAt,
      });
      emitAdminEvent("order", `New order ${order.reference} from ${order.name} (+91 ${order.mobile})`);
      return;
    } catch (err) {
      console.error("[db] createOrderRecord PostgreSQL insert failed:", err);
    }
  }
  const env = await readFileEnvelope();
  await writeFileEnvelope({
    ...env,
    site: { ...env.site, orders: [order, ...env.site.orders] },
  });
  emitAdminEvent("order", `New order ${order.reference} from ${order.name} (+91 ${order.mobile})`);
}

export async function createEnquiryRecord(enq: RepairEnquiryRecord): Promise<void> {
  if (db) {
    try {
      await ensurePgTables();
      await db.insert(repairEnquiries).values({
        id: enq.id,
        reference: enq.reference,
        payload: enq,
        status: enq.status,
        createdAt: enq.createdAt,
      });
      emitAdminEvent("enquiry", `New repair enquiry ${enq.reference} from ${enq.name} (${enq.brand} ${enq.model})`);
      return;
    } catch (err) {
      console.error("[db] createEnquiryRecord PostgreSQL insert failed:", err);
    }
  }
  const env = await readFileEnvelope();
  await writeFileEnvelope({
    ...env,
    site: { ...env.site, enquiries: [enq, ...env.site.enquiries] },
  });
  emitAdminEvent("enquiry", `New repair enquiry ${enq.reference} from ${enq.name} (${enq.brand} ${enq.model})`);
}

export async function createMessageRecord(msg: ContactMessageRecord): Promise<void> {
  if (db) {
    try {
      await ensurePgTables();
      await db.insert(contactMessages).values({
        id: msg.id,
        name: msg.name,
        mobile: msg.mobile,
        message: msg.message,
        status: msg.status,
        createdAt: msg.createdAt,
      });
      emitAdminEvent("message", `New contact message from ${msg.name} (+91 ${msg.mobile})`);
      return;
    } catch (err) {
      console.error("[db] createMessageRecord PostgreSQL insert failed:", err);
    }
  }
  const env = await readFileEnvelope();
  await writeFileEnvelope({
    ...env,
    site: { ...env.site, messages: [msg, ...env.site.messages] },
  });
  emitAdminEvent("message", `New contact message from ${msg.name} (+91 ${msg.mobile})`);
}

export async function updateSiteData(
  updater: (current: SiteDataSnapshot) => SiteDataSnapshot,
): Promise<SiteDataSnapshot> {
  if (db) {
    try {
      const current = await readPgSiteSnapshot();
      const nextSite = updater(current);
      const { orders, enquiries, messages, ...cmsPart } = nextSite;

      await db.transaction(async (tx) => {
        await tx
          .insert(siteStoreState)
          .values({ key: STORE_KEY, data: cmsPart })
          .onConflictDoUpdate({
            target: siteStoreState.key,
            set: { data: cmsPart, updatedAt: new Date() },
          });

        // Only replace relational tables when explicitly modified so unrelated
        // CMS edits cannot race with or overwrite incoming customer requests.
        if (orders !== current.orders) {
          await tx.delete(customerOrders);
          if (orders.length > 0) {
            await tx.insert(customerOrders).values(
              orders.map((o) => ({
                id: o.id,
                reference: o.reference,
                name: o.name,
                mobile: o.mobile,
                fulfillment: o.fulfillment,
                notes: o.notes ?? null,
                items: o.items,
                subtotal: o.subtotal,
                status: o.status,
                createdAt: o.createdAt,
              })),
            );
          }
        }

        if (enquiries !== current.enquiries) {
          await tx.delete(repairEnquiries);
          if (enquiries.length > 0) {
            await tx.insert(repairEnquiries).values(
              enquiries.map((e) => ({
                id: e.id,
                reference: e.reference,
                payload: e,
                status: e.status,
                createdAt: e.createdAt,
              })),
            );
          }
        }

        if (messages !== current.messages) {
          await tx.delete(contactMessages);
          if (messages.length > 0) {
            await tx.insert(contactMessages).values(
              messages.map((m) => ({
                id: m.id,
                name: m.name,
                mobile: m.mobile,
                message: m.message,
                status: m.status,
                createdAt: m.createdAt,
              })),
            );
          }
        }
      });

      emitAdminEvent("site-update", "Site settings updated by admin");
      return nextSite;
    } catch (err) {
      console.error("[db] updateSiteData PostgreSQL transaction failed:", err);
    }
  }

  const env = await readFileEnvelope();
  const nextSite = updater(env.site);
  await writeFileEnvelope({ ...env, site: nextSite });
  emitAdminEvent("site-update", "Site settings updated by admin");
  return nextSite;
}

async function recordLoginActivity(
  user: ServerUserRecord,
  eventType: "login" | "register",
  userAgent?: string | null,
) {
  const now = new Date().toISOString();
  const device = summarizeDevice(userAgent);
  const ev: LoginEventRecord = {
    id: `log-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    userId: user.id,
    name: user.name,
    mobile: user.mobile,
    email: user.email,
    role: user.role,
    eventType,
    device,
    createdAt: now,
  };

  if (db) {
    try {
      await ensurePgTables();
      await db
        .update(appUsers)
        .set({ loginCount: (user.loginCount ?? 0) + 1, lastLoginAt: now })
        .where(eq(appUsers.id, user.id));
      await db.insert(loginEvents).values({
        id: ev.id,
        userId: ev.userId,
        name: ev.name,
        mobile: ev.mobile,
        email: ev.email ?? null,
        role: ev.role,
        eventType: ev.eventType,
        device: ev.device,
        createdAt: ev.createdAt,
      });
      emitAdminEvent(
        eventType === "register" ? "user-register" : "user-login",
        `${eventType === "register" ? "New user registered" : "User signed in"}: ${user.name} (+91 ${user.mobile})`,
      );
      return;
    } catch {
      // Fallback
    }
  }

  const env = await readFileEnvelope();
  const nextUsers = env.users.map((u) =>
    u.id === user.id ? { ...u, loginCount: (u.loginCount ?? 0) + 1, lastLoginAt: now } : u,
  );
  await writeFileEnvelope({
    ...env,
    users: nextUsers,
    loginEvents: [ev, ...env.loginEvents].slice(0, 150),
  });
  emitAdminEvent(
    eventType === "register" ? "user-register" : "user-login",
    `${eventType === "register" ? "New user registered" : "User signed in"}: ${user.name} (+91 ${user.mobile})`,
  );
}

export async function authenticateServerUser(
  identifier: string,
  password: string,
  userAgent?: string | null,
): Promise<{ ok: true; user: ServerUserRecord } | { ok: false; error: string }> {
  let usersList: ServerUserRecord[] = [];

  if (db) {
    try {
      await ensurePgTables();
      const rows = await db.select().from(appUsers);
      usersList = rows.map((u) => ({
        id: u.id,
        name: u.name,
        mobile: u.mobile,
        email: u.email ?? undefined,
        role: (u.role as "customer" | "admin") || "customer",
        passwordHash: u.passwordHash,
        loginCount: u.loginCount,
        lastLoginAt: u.lastLoginAt ?? undefined,
        createdAt: u.createdAt,
      }));
    } catch {
      usersList = (await readFileEnvelope()).users;
    }
  } else {
    usersList = (await readFileEnvelope()).users;
  }

  const key = identifier.trim().toLowerCase();

  const adminUser = usersList.find((u) => u.role === "admin");
  if (
    adminUser &&
    (key === "admin" || key === adminUser.email?.toLowerCase() || key === adminUser.mobile) &&
    verifyPassword(password, adminUser.passwordHash)
  ) {
    await recordLoginActivity(adminUser, "login", userAgent);
    return { ok: true, user: adminUser };
  }

  const customer = usersList.find(
    (u) =>
      u.role === "customer" &&
      (u.mobile === key || (u.email && u.email.toLowerCase() === key)),
  );
  if (customer) {
    if (!verifyPassword(password, customer.passwordHash)) {
      return { ok: false, error: "Incorrect password for this account." };
    }
    await recordLoginActivity(customer, "login", userAgent);
    return { ok: true, user: customer };
  }

  return {
    ok: false,
    error: "Account not found. Create an account or use the demo credentials.",
  };
}

export async function registerServerUser(
  input: {
    name: string;
    mobile: string;
    email?: string;
    password: string;
  },
  userAgent?: string | null,
): Promise<{ ok: true; user: ServerUserRecord } | { ok: false; error: string }> {
  const mobile = input.mobile.trim();
  const email = input.email?.trim().toLowerCase() || undefined;

  if (db) {
    try {
      await ensurePgTables();
      const rows = await db.select().from(appUsers);
      const exists = rows.some(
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
        loginCount: 0,
        createdAt: new Date().toISOString(),
      };

      await db.insert(appUsers).values({
        id: created.id,
        name: created.name,
        mobile: created.mobile,
        email: created.email ?? null,
        role: created.role,
        passwordHash: created.passwordHash,
        loginCount: 0,
        lastLoginAt: null,
        createdAt: created.createdAt,
      });

      await recordLoginActivity(created, "register", userAgent);
      return { ok: true, user: created };
    } catch (err) {
      console.error("[db] getFullAdminData PostgreSQL query failed:", err);
    }
  }

  const env = await readFileEnvelope();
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
    loginCount: 0,
    createdAt: new Date().toISOString(),
  };

  await writeFileEnvelope({
    ...env,
    users: [...env.users, created],
  });

  await recordLoginActivity(created, "register", userAgent);
  return { ok: true, user: created };
}
