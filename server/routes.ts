import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertInquirySchema, insertProductSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Categories
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch categories" });
    }
  });

  app.get("/api/categories/:slug", async (req, res) => {
    try {
      const { slug } = req.params;
      const category = await storage.getCategoryBySlug(slug);
      if (!category) {
        return res.status(404).json({ error: "Category not found" });
      }
      res.json(category);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch category" });
    }
  });

  // Products
  app.get("/api/products", async (req, res) => {
    try {
      const { category, featured, search } = req.query;
      
      let products;
      if (category) {
        // First try to find category by slug, then by id
        const categoryData = await storage.getCategoryBySlug(category as string);
        const categoryId = categoryData?.id || category;
        products = await storage.getProductsByCategory(categoryId as string);
      } else if (featured === 'true') {
        products = await storage.getFeaturedProducts();
      } else if (search) {
        products = await storage.searchProducts(search as string);
      } else {
        products = await storage.getProducts();
      }
      
      res.json(products);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch products" });
    }
  });

  app.get("/api/products/:slug", async (req, res) => {
    try {
      const { slug } = req.params;
      const product = await storage.getProductBySlug(slug);
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch product" });
    }
  });

  app.post("/api/products", async (req, res) => {
    try {
      const validatedData = insertProductSchema.parse(req.body);
      const product = await storage.createProduct(validatedData);
      res.status(201).json(product);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: "Validation failed",
          details: error.errors
        });
      }
      res.status(500).json({ error: "Failed to create product" });
    }
  });

  // Sliders
  app.get("/api/sliders", async (req, res) => {
    try {
      const sliders = await storage.getActiveSliders();
      res.json(sliders);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch sliders" });
    }
  });

  // Inquiries
  app.post("/api/inquiries", async (req, res) => {
    try {
      const validatedData = insertInquirySchema.parse(req.body);
      const inquiry = await storage.createInquiry(validatedData);
      
      // TODO: Send email notification here
      console.log("New inquiry received:", inquiry);
      
      res.status(201).json({ 
        message: "Inquiry submitted successfully",
        id: inquiry.id
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: "Validation failed",
          details: error.errors
        });
      }
      res.status(500).json({ error: "Failed to submit inquiry" });
    }
  });

  // Generate PDF catalog
  app.get("/api/catalog/download", async (req, res) => {
    try {
      const { category } = req.query;
      
      // TODO: Implement PDF generation with Puppeteer
      // For now, return a mock response
      res.json({ 
        message: "PDF generation would happen here",
        downloadUrl: `/api/catalog/pdf/${category || 'complete'}.pdf`
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to generate catalog" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
