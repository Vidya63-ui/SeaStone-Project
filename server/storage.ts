import { optimizations, type Optimization, type InsertOptimization, users, type User, type InsertUser } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  createOptimization(optimization: InsertOptimization): Promise<Optimization>;
  getOptimizations(): Promise<Optimization[]>;
  getOptimizationById(id: number): Promise<Optimization | undefined>;
  getOptimizationsByAsin(asin: string): Promise<Optimization[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async createOptimization(optimization: InsertOptimization): Promise<Optimization> {
    const [result] = await db.insert(optimizations).values(optimization).returning();
    return result;
  }

  async getOptimizations(): Promise<Optimization[]> {
    return await db.select().from(optimizations).orderBy(desc(optimizations.createdAt));
  }

  async getOptimizationById(id: number): Promise<Optimization | undefined> {
    const [result] = await db.select().from(optimizations).where(eq(optimizations.id, id));
    return result || undefined;
  }

  async getOptimizationsByAsin(asin: string): Promise<Optimization[]> {
    return await db.select().from(optimizations).where(eq(optimizations.asin, asin)).orderBy(desc(optimizations.createdAt));
  }
}

export const storage = new DatabaseStorage();
