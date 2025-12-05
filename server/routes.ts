import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { scrapeAmazonProduct, getMockProductData } from "./services/scraper";
import { optimizeWithAI } from "./services/ai-optimizer";
import { asinSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.post("/api/optimize", async (req, res) => {
    try {
      const validationResult = asinSchema.safeParse(req.body);
      
      if (!validationResult.success) {
        return res.status(400).json({ 
          message: "Invalid ASIN format. ASIN must be exactly 10 alphanumeric characters." 
        });
      }

      const { asin } = validationResult.data;

      let productData;
      try {
        productData = await scrapeAmazonProduct(asin);
      } catch (scrapeError) {
        console.warn(`Scraping failed for ${asin}, using mock data:`, scrapeError);
        productData = getMockProductData(asin);
      }

      const optimizationResult = await optimizeWithAI(productData);

      const optimization = await storage.createOptimization({
        asin,
        originalTitle: productData.title,
        originalBulletPoints: productData.bulletPoints,
        originalDescription: productData.description,
        optimizedTitle: optimizationResult.optimizedTitle,
        optimizedBulletPoints: optimizationResult.optimizedBulletPoints,
        optimizedDescription: optimizationResult.optimizedDescription,
        keywords: optimizationResult.keywords,
      });

      return res.json(optimization);
    } catch (error) {
      console.error("Optimization error:", error);
      return res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to optimize product listing" 
      });
    }
  });

  app.get("/api/optimizations", async (req, res) => {
    try {
      const optimizations = await storage.getOptimizations();
      return res.json(optimizations);
    } catch (error) {
      console.error("Failed to fetch optimizations:", error);
      return res.status(500).json({ 
        message: "Failed to fetch optimization history" 
      });
    }
  });

  app.get("/api/optimizations/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id, 10);
      
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid optimization ID" });
      }

      const optimization = await storage.getOptimizationById(id);
      
      if (!optimization) {
        return res.status(404).json({ message: "Optimization not found" });
      }

      return res.json(optimization);
    } catch (error) {
      console.error("Failed to fetch optimization:", error);
      return res.status(500).json({ 
        message: "Failed to fetch optimization" 
      });
    }
  });

  app.get("/api/optimizations/asin/:asin", async (req, res) => {
    try {
      const validationResult = asinSchema.safeParse({ asin: req.params.asin });
      
      if (!validationResult.success) {
        return res.status(400).json({ 
          message: "Invalid ASIN format" 
        });
      }

      const optimizations = await storage.getOptimizationsByAsin(validationResult.data.asin);
      return res.json(optimizations);
    } catch (error) {
      console.error("Failed to fetch optimizations by ASIN:", error);
      return res.status(500).json({ 
        message: "Failed to fetch optimizations" 
      });
    }
  });

  return httpServer;
}
