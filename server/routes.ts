import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertInquirySchema, 
  insertProductSchema, 
  insertCategorySchema,
  loginSchema,
  registerSchema 
} from "@shared/schema";
import { z } from "zod";
import { 
  authenticateToken, 
  requireRole, 
  generateToken, 
  comparePassword,
  type AuthRequest 
} from "./auth";

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = loginSchema.parse(req.body);
      
      const user = await storage.getUserByEmail(email);
      if (!user || !user.isActive) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const isValidPassword = await comparePassword(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const token = generateToken(user.id);
      
      // Return user data without password
      const { password: _, ...userData } = user;
      
      res.json({
        message: "Login successful",
        token,
        user: userData
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: "Validation failed",
          details: error.errors
        });
      }
      res.status(500).json({ error: "Login failed" });
    }
  });

  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = registerSchema.parse(req.body);
      
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ error: "Email already registered" });
      }

      const user = await storage.createUser(userData);
      const token = generateToken(user.id);
      
      // Return user data without password
      const { password: _, ...userResponse } = user;
      
      res.status(201).json({
        message: "Registration successful",
        token,
        user: userResponse
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: "Validation failed",
          details: error.errors
        });
      }
      res.status(500).json({ error: "Registration failed" });
    }
  });

  app.get("/api/auth/me", authenticateToken, async (req: AuthRequest, res) => {
    const { password: _, ...userData } = req.user!;
    res.json({ user: userData });
  });

  app.post("/api/auth/logout", authenticateToken, async (req: AuthRequest, res) => {
    // In a real implementation, you'd invalidate the token
    res.json({ message: "Logout successful" });
  });

  // Admin routes
  app.get("/api/admin/users", 
    authenticateToken, 
    requireRole(["super_admin", "admin"]), 
    async (req, res) => {
      try {
        const users = await storage.getUsers();
        const usersWithoutPasswords = users.map(({ password, ...user }) => user);
        res.json(usersWithoutPasswords);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch users" });
      }
    }
  );

  app.post("/api/admin/categories", 
    authenticateToken, 
    requireRole(["super_admin", "admin"]), 
    async (req, res) => {
      try {
        const validatedData = insertCategorySchema.parse(req.body);
        const category = await storage.createCategory(validatedData);
        res.status(201).json(category);
      } catch (error) {
        if (error instanceof z.ZodError) {
          return res.status(400).json({ 
            error: "Validation failed",
            details: error.errors
          });
        }
        res.status(500).json({ error: "Failed to create category" });
      }
    }
  );

  app.get("/api/admin/inquiries", 
    authenticateToken, 
    requireRole(["super_admin", "admin"]), 
    async (req, res) => {
      try {
        const inquiries = await storage.getInquiries();
        res.json(inquiries);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch inquiries" });
      }
    }
  );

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

  app.post("/api/products", 
    authenticateToken, 
    requireRole(["super_admin", "admin"]), 
    async (req, res) => {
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
    }
  );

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
