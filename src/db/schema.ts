import { integer, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const siteStoreState = pgTable("site_store_state", {
  key: text("key").primaryKey(),
  data: jsonb("data").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const appUsers = pgTable("app_users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  mobile: text("mobile").notNull(),
  email: text("email"),
  role: text("role").notNull().default("customer"),
  passwordHash: text("password_hash").notNull(),
  loginCount: integer("login_count").notNull().default(0),
  lastLoginAt: text("last_login_at"),
  createdAt: text("created_at").notNull(),
});

export const loginEvents = pgTable("login_events", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  name: text("name").notNull(),
  mobile: text("mobile").notNull(),
  email: text("email"),
  role: text("role").notNull(),
  eventType: text("event_type").notNull(),
  device: text("device").notNull(),
  createdAt: text("created_at").notNull(),
});

export const customerOrders = pgTable("customer_orders", {
  id: text("id").primaryKey(),
  reference: text("reference").notNull(),
  name: text("name").notNull(),
  mobile: text("mobile").notNull(),
  address: text("address"),
  fulfillment: text("fulfillment").notNull(),
  notes: text("notes"),
  items: jsonb("items").notNull(),
  subtotal: integer("subtotal").notNull().default(0),
  status: text("status").notNull().default("new"),
  createdAt: text("created_at").notNull(),
});

export const repairEnquiries = pgTable("repair_enquiries", {
  id: text("id").primaryKey(),
  reference: text("reference").notNull(),
  payload: jsonb("payload").notNull(),
  status: text("status").notNull().default("new"),
  createdAt: text("created_at").notNull(),
});

export const contactMessages = pgTable("contact_messages", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  mobile: text("mobile").notNull(),
  message: text("message").notNull(),
  status: text("status").notNull().default("new"),
  createdAt: text("created_at").notNull(),
});

export const siteNotifications = pgTable("site_notifications", {
  id: text("id").primaryKey(),
  audience: text("audience").notNull(),
  targetMobile: text("target_mobile"),
  category: text("category").notNull(),
  title: text("title").notNull(),
  message: text("message").notNull(),
  href: text("href"),
  createdAt: text("created_at").notNull(),
});

export const uploadedImages = pgTable("uploaded_images", {
  id: text("id").primaryKey(),
  mimeType: text("mime_type").notNull(),
  dataBase64: text("data_base64").notNull(),
  bytes: integer("bytes").notNull(),
  createdAt: text("created_at").notNull(),
});
