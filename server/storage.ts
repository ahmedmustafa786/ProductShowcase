import { 
  type Category, 
  type InsertCategory, 
  type Product, 
  type InsertProduct,
  type Slider,
  type InsertSlider,
  type Inquiry,
  type InsertInquiry,
  type User,
  type InsertUser,
  type Session
} from "@shared/schema";
import { randomUUID } from "crypto";
import bcrypt from "bcryptjs";

export interface IStorage {
  // Categories
  getCategories(): Promise<Category[]>;
  getCategoryBySlug(slug: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;
  
  // Products
  getProducts(): Promise<Product[]>;
  getProductsByCategory(categoryId: string): Promise<Product[]>;
  getFeaturedProducts(): Promise<Product[]>;
  getProductBySlug(slug: string): Promise<Product | undefined>;
  searchProducts(query: string): Promise<Product[]>;
  createProduct(product: InsertProduct): Promise<Product>;
  
  // Sliders
  getActiveSliders(): Promise<Slider[]>;
  createSlider(slider: InsertSlider): Promise<Slider>;
  
  // Inquiries
  createInquiry(inquiry: InsertInquiry): Promise<Inquiry>;
  getInquiries(): Promise<Inquiry[]>;
  
  // Users
  createUser(user: InsertUser): Promise<User>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserById(id: string): Promise<User | undefined>;
  updateUser(id: string, user: Partial<User>): Promise<User>;
  getUsers(): Promise<User[]>;
  
  // Sessions
  createSession(userId: string, token: string, expiresAt: string): Promise<Session>;
  getSessionByToken(token: string): Promise<Session | undefined>;
  deleteSession(token: string): Promise<void>;
  deleteUserSessions(userId: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private categories: Map<string, Category>;
  private products: Map<string, Product>;
  private sliders: Map<string, Slider>;
  private inquiries: Map<string, Inquiry>;
  private users: Map<string, User>;
  private sessions: Map<string, Session>;

  constructor() {
    this.categories = new Map();
    this.products = new Map();
    this.sliders = new Map();
    this.inquiries = new Map();
    this.users = new Map();
    this.sessions = new Map();
    this.seedData();
  }

  private seedData() {
    // Seed categories
    const electronics: Category = {
      id: "electronics",
      name: "Electronics",
      slug: "electronics",
      description: "Advanced electronic components and systems for modern applications",
      image: "https://images.unsplash.com/photo-1518770660439-4636190af475?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
      parentId: null,
      order: 1,
    };
    
    const industrial: Category = {
      id: "industrial",
      name: "Industrial Equipment",
      slug: "industrial",
      description: "Heavy-duty equipment and machinery for industrial operations",
      image: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
      parentId: null,
      order: 2,
    };
    
    const medical: Category = {
      id: "medical",
      name: "Medical Equipment",
      slug: "medical",
      description: "Professional medical equipment and healthcare solutions",
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
      parentId: null,
      order: 3,
    };
    
    const textiles: Category = {
      id: "textiles",
      name: "Textiles",
      slug: "textiles",
      description: "Premium fabrics and textile solutions for diverse industries",
      image: "https://images.unsplash.com/photo-1586105251261-72a756497a11?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
      parentId: null,
      order: 4,
    };
    
    const chemical: Category = {
      id: "chemical",
      name: "Chemicals",
      slug: "chemical",
      description: "High-quality chemical solutions for various industrial processes",
      image: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
      parentId: null,
      order: 5,
    };
    
    const construction: Category = {
      id: "construction",
      name: "Construction",
      slug: "construction",
      description: "Durable construction materials and building solutions",
      image: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
      parentId: null,
      order: 6,
    };

    [electronics, industrial, medical, textiles, chemical, construction].forEach(cat => {
      this.categories.set(cat.id, cat);
    });

    // Seed products
    const products: Product[] = [
      {
        id: "sensor-xj2000",
        categoryId: "electronics",
        name: "Industrial Pressure Sensor XJ-2000",
        slug: "industrial-pressure-sensor-xj2000",
        description: "High-precision digital pressure sensor for industrial automation systems with advanced monitoring capabilities.",
        sku: "XJ-2000-PS",
        images: ["https://images.unsplash.com/photo-1581094794329-c8112a89af12?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300"],
        specifications: {
          "Pressure Range": "0-1000 PSI",
          "Accuracy": "±0.1%",
          "Operating Temperature": "-40°C to +125°C",
          "Output Signal": "4-20mA",
          "Material": "Stainless Steel 316L",
          "Certification": "ISO 9001, CE"
        },
        isFeatured: true,
        status: "active",
        order: 1,
      },
      {
        id: "monitor-md500",
        categoryId: "medical",
        name: "Patient Monitor Pro MD-500",
        slug: "patient-monitor-pro-md500",
        description: "Advanced patient monitoring system with multi-parameter tracking including ECG, SpO2, and blood pressure monitoring.",
        sku: "MD-500-PM",
        images: ["https://images.unsplash.com/photo-1559757175-0eb30cd8c063?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300"],
        specifications: {
          "Display": "15.6\" TFT LCD",
          "Parameters": "ECG, SpO2, NIBP, Temperature",
          "Alarms": "Visual and Audio",
          "Battery Life": "4 hours continuous",
          "Connectivity": "WiFi, Ethernet",
          "Certification": "FDA Approved, CE Mark"
        },
        isFeatured: true,
        status: "active",
        order: 2,
      },
      {
        id: "fabric-tf300",
        categoryId: "textiles",
        name: "Technical Fabric TF-300",
        slug: "technical-fabric-tf300",
        description: "High-performance technical fabric for industrial applications with superior durability and chemical resistance.",
        sku: "TF-300-HT",
        images: ["https://images.unsplash.com/photo-1586105251261-72a756497a11?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300"],
        specifications: {
          "Material": "Aramid Fiber Blend",
          "Weight": "300 GSM",
          "Tensile Strength": "3000 N/5cm",
          "Temperature Resistance": "Up to 400°C",
          "Chemical Resistance": "Excellent",
          "Applications": "Industrial, Automotive, Aerospace"
        },
        isFeatured: true,
        status: "active",
        order: 3,
      },
      {
        id: "tool-ct800",
        categoryId: "industrial",
        name: "Precision Cutting Tool CT-800",
        slug: "precision-cutting-tool-ct800",
        description: "High-precision cutting tool for manufacturing applications with advanced coating technology.",
        sku: "CT-800-PC",
        images: ["https://images.unsplash.com/photo-1581094794329-c8112a89af12?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300"],
        specifications: {
          "Material": "Tungsten Carbide",
          "Coating": "TiAlN",
          "Diameter": "10mm",
          "Length": "100mm",
          "Tolerance": "±0.005mm",
          "Max RPM": "15,000"
        },
        isFeatured: true,
        status: "active",
        order: 4,
      },
      {
        id: "pcb-ml400",
        categoryId: "electronics",
        name: "Multi-Layer PCB ML-400",
        slug: "multi-layer-pcb-ml400",
        description: "Advanced multi-layer PCB for complex electronic systems with high-density interconnects.",
        sku: "ML-400-PCB",
        images: ["https://images.unsplash.com/photo-1518770660439-4636190af475?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300"],
        specifications: {
          "Layers": "4-Layer",
          "Material": "FR-4",
          "Thickness": "1.6mm",
          "Min Trace Width": "0.1mm",
          "Via Size": "0.2mm",
          "Surface Finish": "HASL Lead-Free"
        },
        isFeatured: false,
        status: "active",
        order: 5,
      },
      {
        id: "storage-cs200",
        categoryId: "chemical",
        name: "Chemical Storage System CS-200",
        slug: "chemical-storage-system-cs200",
        description: "Safe and efficient chemical storage solution for laboratories with advanced safety features.",
        sku: "CS-200-ST",
        images: ["https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300"],
        specifications: {
          "Capacity": "200 Liters",
          "Material": "Stainless Steel 316L",
          "Safety Features": "Leak Detection, Auto Shut-off",
          "Temperature Control": "±1°C Accuracy",
          "Ventilation": "Integrated Fume Extraction",
          "Compliance": "OSHA, EPA Standards"
        },
        isFeatured: false,
        status: "active",
        order: 6,
      },
      {
        id: "beam-sb600",
        categoryId: "construction",
        name: "Steel I-Beam SB-600",
        slug: "steel-i-beam-sb600",
        description: "High-strength steel beams for construction projects with superior load-bearing capacity.",
        sku: "SB-600-ST",
        images: ["https://images.unsplash.com/photo-1504307651254-35680f356dfd?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300"],
        specifications: {
          "Grade": "A992 Steel",
          "Depth": "600mm",
          "Weight": "122 kg/m",
          "Yield Strength": "345 MPa",
          "Coating": "Hot-Dip Galvanized",
          "Standards": "ASTM A992, EN 10025"
        },
        isFeatured: false,
        status: "active",
        order: 7,
      },
      {
        id: "instruments-si100",
        categoryId: "medical",
        name: "Surgical Instrument Set SI-100",
        slug: "surgical-instrument-set-si100",
        description: "Professional surgical instruments for medical procedures with precision manufacturing.",
        sku: "SI-100-SU",
        images: ["https://images.unsplash.com/photo-1559757148-5c350d0d3c56?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300"],
        specifications: {
          "Material": "Surgical Grade Stainless Steel",
          "Set Includes": "20 Instruments",
          "Sterilization": "Autoclave Compatible",
          "Finish": "Satin Polish",
          "Warranty": "2 Years",
          "Certification": "FDA Approved, CE Mark"
        },
        isFeatured: false,
        status: "active",
        order: 8,
      }
    ];

    products.forEach(product => {
      this.products.set(product.id, product);
    });

    // Seed sliders
    const sliders: Slider[] = [
      {
        id: "slide1",
        title: "Premium Industrial Equipment",
        subtitle: "Discover our cutting-edge manufacturing solutions",
        image: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&h=1080",
        linkUrl: "/products?category=industrial",
        buttonText: "Explore Products",
        order: 1,
        isActive: true,
      },
      {
        id: "slide2",
        title: "Advanced Electronics",
        subtitle: "State-of-the-art components for modern applications",
        image: "https://images.unsplash.com/photo-1518770660439-4636190af475?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&h=1080",
        linkUrl: "/products?category=electronics",
        buttonText: "View Catalog",
        order: 2,
        isActive: true,
      },
      {
        id: "slide3",
        title: "Quality Textiles & Materials",
        subtitle: "Premium fabrics and materials for industry leaders",
        image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&h=1080",
        linkUrl: "/products?category=textiles",
        buttonText: "Request Samples",
        order: 3,
        isActive: true,
      }
    ];

    sliders.forEach(slider => {
      this.sliders.set(slider.id, slider);
    });

    // Seed users with default accounts
    this.seedUsers();
  }

  private async seedUsers() {
    const defaultUsers = [
      {
        id: "super-admin-1",
        email: "superadmin@procatalog.com",
        password: await bcrypt.hash("superadmin123", 10),
        fullName: "Super Admin",
        role: "super_admin" as const,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: "admin-1",
        email: "admin@procatalog.com",
        password: await bcrypt.hash("admin123", 10),
        fullName: "Admin User",
        role: "admin" as const,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: "user-1",
        email: "user@procatalog.com",
        password: await bcrypt.hash("user123", 10),
        fullName: "Regular User",
        role: "user" as const,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
    ];

    defaultUsers.forEach(user => {
      this.users.set(user.id, user);
    });
  }

  async getCategories(): Promise<Category[]> {
    return Array.from(this.categories.values()).sort((a, b) => (a.order || 0) - (b.order || 0));
  }

  async getCategoryBySlug(slug: string): Promise<Category | undefined> {
    return Array.from(this.categories.values()).find(cat => cat.slug === slug);
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const id = randomUUID();
    const category: Category = { ...insertCategory, id };
    this.categories.set(id, category);
    return category;
  }

  async getProducts(): Promise<Product[]> {
    return Array.from(this.products.values()).sort((a, b) => (a.order || 0) - (b.order || 0));
  }

  async getProductsByCategory(categoryId: string): Promise<Product[]> {
    return Array.from(this.products.values())
      .filter(product => product.categoryId === categoryId)
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  }

  async getFeaturedProducts(): Promise<Product[]> {
    return Array.from(this.products.values())
      .filter(product => product.isFeatured)
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  }

  async getProductBySlug(slug: string): Promise<Product | undefined> {
    return Array.from(this.products.values()).find(product => product.slug === slug);
  }

  async searchProducts(query: string): Promise<Product[]> {
    const searchTerm = query.toLowerCase();
    return Array.from(this.products.values())
      .filter(product => 
        product.name.toLowerCase().includes(searchTerm) ||
        product.description.toLowerCase().includes(searchTerm) ||
        product.sku.toLowerCase().includes(searchTerm)
      )
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const id = randomUUID();
    const product: Product = { ...insertProduct, id };
    this.products.set(id, product);
    return product;
  }

  async getActiveSliders(): Promise<Slider[]> {
    return Array.from(this.sliders.values())
      .filter(slider => slider.isActive)
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  }

  async createSlider(insertSlider: InsertSlider): Promise<Slider> {
    const id = randomUUID();
    const slider: Slider = { ...insertSlider, id };
    this.sliders.set(id, slider);
    return slider;
  }

  async createInquiry(insertInquiry: InsertInquiry): Promise<Inquiry> {
    const id = randomUUID();
    const inquiry: Inquiry = {
      ...insertInquiry,
      id,
      createdAt: new Date().toISOString(),
    };
    this.inquiries.set(id, inquiry);
    return inquiry;
  }

  async getInquiries(): Promise<Inquiry[]> {
    return Array.from(this.inquiries.values())
      .sort((a, b) => new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime());
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const hashedPassword = await bcrypt.hash(insertUser.password, 10);
    const user: User = {
      ...insertUser,
      id,
      password: hashedPassword,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.users.set(id, user);
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async getUserById(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async updateUser(id: string, updateData: Partial<User>): Promise<User> {
    const user = this.users.get(id);
    if (!user) {
      throw new Error("User not found");
    }
    const updatedUser = { 
      ...user, 
      ...updateData, 
      updatedAt: new Date().toISOString() 
    };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getUsers(): Promise<User[]> {
    return Array.from(this.users.values())
      .sort((a, b) => new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime());
  }

  async createSession(userId: string, token: string, expiresAt: string): Promise<Session> {
    const id = randomUUID();
    const session: Session = {
      id,
      userId,
      token,
      expiresAt,
      createdAt: new Date().toISOString(),
    };
    this.sessions.set(token, session);
    return session;
  }

  async getSessionByToken(token: string): Promise<Session | undefined> {
    const session = this.sessions.get(token);
    if (session && new Date(session.expiresAt) > new Date()) {
      return session;
    }
    if (session) {
      this.sessions.delete(token);
    }
    return undefined;
  }

  async deleteSession(token: string): Promise<void> {
    this.sessions.delete(token);
  }

  async deleteUserSessions(userId: string): Promise<void> {
    for (const [token, session] of this.sessions.entries()) {
      if (session.userId === userId) {
        this.sessions.delete(token);
      }
    }
  }
}

export const storage = new MemStorage();
