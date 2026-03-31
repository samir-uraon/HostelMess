import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { convenersTable } from "./conveners";

export const mealsTable = pgTable("meals", {
  id: serial("id").primaryKey(),
  convenerId: integer("convener_id").notNull().references(() => convenersTable.id),
  date: text("date").notNull(),
  mealType: text("meal_type").notNull(),
  items: text("items").notNull(),
  description: text("description"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertMealSchema = createInsertSchema(mealsTable).omit({ id: true, createdAt: true });
export type InsertMeal = z.infer<typeof insertMealSchema>;
export type Meal = typeof mealsTable.$inferSelect;
