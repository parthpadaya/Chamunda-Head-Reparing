import { jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const siteStoreState = pgTable("site_store_state", {
  key: text("key").primaryKey(),
  data: jsonb("data").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
