import { pgTable, text, serial, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const convenersTable = pgTable("conveners", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  section: text("section").notNull(),
  phone: text("phone"),
  email: text("email"),
  password: text("password").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertConvenerSchema = createInsertSchema(convenersTable).omit({ id: true, createdAt: true });
export type InsertConvener = z.infer<typeof insertConvenerSchema>;
export type Convener = typeof convenersTable.$inferSelect;
