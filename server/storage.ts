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

// In-memory fallback storage for when database is unavailable
class MemoryStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private optimizations: Optimization[] = [];
  private optimizationId = 1;

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(u => u.username === username);
  }

  async createUser(user: InsertUser): Promise<User> {
    const newUser: User = { id: Date.now().toString(), ...user };
    this.users.set(newUser.id, newUser);
    return newUser;
  }

  async createOptimization(optimization: InsertOptimization): Promise<Optimization> {
    const newOptimization: Optimization = { 
      id: this.optimizationId++, 
      ...optimization, 
      createdAt: new Date() 
    };
    this.optimizations.push(newOptimization);
    return newOptimization;
  }

  async getOptimizations(): Promise<Optimization[]> {
    return [...this.optimizations].reverse();
  }

  async getOptimizationById(id: number): Promise<Optimization | undefined> {
    return this.optimizations.find(o => o.id === id);
  }

  async getOptimizationsByAsin(asin: string): Promise<Optimization[]> {
    return this.optimizations.filter(o => o.asin === asin).reverse();
  }
}

export class DatabaseStorage implements IStorage {
  private memoryStorageBackup: MemoryStorage;
  private isConnected = true;

  constructor() {
    this.memoryStorageBackup = new MemoryStorage();
  }

  private async executeWithFallback<T>(
    operation: () => Promise<T>,
    fallbackFn: () => Promise<T>
  ): Promise<T> {
    try {
      return await operation();
    } catch (error) {
      console.warn("Database operation failed, falling back to in-memory storage:", error);
      this.isConnected = false;
      return fallbackFn();
    }
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.executeWithFallback(
      () => db.select().from(users).where(eq(users.id, id)).then(res => res[0]),
      () => this.memoryStorageBackup.getUser(id)
    );
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return this.executeWithFallback(
      () => db.select().from(users).where(eq(users.username, username)).then(res => res[0]),
      () => this.memoryStorageBackup.getUserByUsername(username)
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    return this.executeWithFallback(
      () => db.insert(users).values(insertUser).returning().then(res => res[0]),
      () => this.memoryStorageBackup.createUser(insertUser)
    );
  }

  async createOptimization(optimization: InsertOptimization): Promise<Optimization> {
    return this.executeWithFallback(
      () => db.insert(optimizations).values(optimization).returning().then(res => res[0]),
      () => this.memoryStorageBackup.createOptimization(optimization)
    );
  }

  async getOptimizations(): Promise<Optimization[]> {
    return this.executeWithFallback(
      () => db.select().from(optimizations).orderBy(desc(optimizations.createdAt)),
      () => this.memoryStorageBackup.getOptimizations()
    );
  }

  async getOptimizationById(id: number): Promise<Optimization | undefined> {
    return this.executeWithFallback(
      () => db.select().from(optimizations).where(eq(optimizations.id, id)).then(res => res[0]),
      () => this.memoryStorageBackup.getOptimizationById(id)
    );
  }

  async getOptimizationsByAsin(asin: string): Promise<Optimization[]> {
    return this.executeWithFallback(
      () => db.select().from(optimizations).where(eq(optimizations.asin, asin)).orderBy(desc(optimizations.createdAt)),
      () => this.memoryStorageBackup.getOptimizationsByAsin(asin)
    );
  }
}

export const storage = new DatabaseStorage();
