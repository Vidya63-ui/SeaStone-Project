import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const optimizations = pgTable("optimizations", {
  id: serial("id").primaryKey(),
  asin: varchar("asin", { length: 20 }).notNull(),
  originalTitle: text("original_title").notNull(),
  originalBulletPoints: text("original_bullet_points").array().notNull(),
  originalDescription: text("original_description").notNull(),
  optimizedTitle: text("optimized_title").notNull(),
  optimizedBulletPoints: text("optimized_bullet_points").array().notNull(),
  optimizedDescription: text("optimized_description").notNull(),
  keywords: text("keywords").array().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const optimizationsRelations = relations(optimizations, ({ }) => ({}));

export const insertOptimizationSchema = createInsertSchema(optimizations).omit({
  id: true,
  createdAt: true,
});

export type InsertOptimization = z.infer<typeof insertOptimizationSchema>;
export type Optimization = typeof optimizations.$inferSelect;

export const asinSchema = z.object({
  asin: z.string().min(10).max(10).regex(/^[A-Z0-9]{10}$/, "ASIN must be 10 alphanumeric characters"),
});

export type AsinInput = z.infer<typeof asinSchema>;
