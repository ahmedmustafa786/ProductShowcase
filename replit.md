# Overview

ProCatalog is a professional B2B product showcase and catalog web application built with a modern full-stack architecture. The application enables businesses to display their products in organized categories, generate downloadable catalogs, and handle customer inquiries. It features a responsive design with a main page slider, hierarchical product categorization, and comprehensive contact/inquiry forms for bulk orders and general communications.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

The frontend is built using React with TypeScript and follows a component-based architecture:

- **Framework**: React 18 with TypeScript for type safety
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Framework**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS custom properties for theming
- **Form Handling**: React Hook Form with Zod validation for type-safe form schemas
- **Build Tool**: Vite for fast development and optimized production builds

The application follows a page-based routing structure with dedicated pages for home, products, product details, catalog downloads, and contact forms. Components are organized into reusable UI components and feature-specific components.

## Backend Architecture

The backend uses Express.js with TypeScript in a RESTful API pattern:

- **Framework**: Express.js with TypeScript for type-safe server-side development
- **Architecture Pattern**: RESTful API with organized route handlers
- **Data Layer**: Abstracted storage interface allowing for multiple storage implementations
- **Development Storage**: In-memory storage with seed data for rapid development
- **Request Handling**: Middleware for JSON parsing, logging, and error handling
- **Development Integration**: Vite middleware integration for seamless full-stack development

The server implements a clean separation between route definitions, business logic, and data storage through the IStorage interface pattern.

## Data Storage Solutions

The application uses a flexible data storage architecture:

- **ORM**: Drizzle ORM for type-safe database operations and schema management
- **Database**: PostgreSQL configured through Neon serverless database
- **Schema Definition**: Centralized schema definitions in shared directory for frontend/backend consistency
- **Development Storage**: Memory-based storage implementation with comprehensive seed data
- **Migration Support**: Drizzle Kit for database schema migrations and version control

The data model supports hierarchical categories (with parent-child relationships), products with multiple images and specifications, promotional sliders, and customer inquiries.

## Authentication and Authorization

Currently, the application operates without user authentication, focusing on public product showcase functionality. The architecture supports future authentication integration through the existing request handling middleware and query client setup.

## External Dependencies

### Database Services
- **Neon Database**: PostgreSQL serverless database hosting
- **Drizzle ORM**: Type-safe database operations and schema management

### Frontend Libraries
- **Radix UI**: Comprehensive set of accessible UI components
- **TanStack Query**: Server state management and caching
- **React Hook Form**: Performant form handling with minimal re-renders
- **Zod**: Runtime type validation for forms and API responses
- **Tailwind CSS**: Utility-first CSS framework for responsive design
- **date-fns**: Date utility library for formatting and manipulation

### Development Tools
- **Vite**: Fast build tool with hot module replacement
- **TypeScript**: Static type checking across the entire stack
- **Wouter**: Lightweight routing library for React
- **PostCSS**: CSS processing with autoprefixer support

### Styling and UI
- **shadcn/ui**: Pre-built component library with consistent design system
- **Lucide Icons**: Modern icon library for consistent iconography
- **CSS Variables**: Dynamic theming support with light/dark mode capability

### Build and Deployment
- **ESBuild**: Fast JavaScript bundler for production builds
- **Node.js**: Runtime environment for server-side execution
- **Express**: Web application framework for API development