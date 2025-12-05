# Amazon Product Listing Optimizer

## Overview

The Amazon Product Listing Optimizer is a full-stack web application that uses AI to enhance Amazon product listings. Users input an ASIN (Amazon Standard Identification Number), and the system fetches the original product details via web scraping, then uses AI to generate optimized versions of the title, bullet points, and description, along with keyword suggestions for improved SEO. The application stores optimization history in a PostgreSQL database and provides a clean interface for comparing original and optimized content.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript  
**Routing**: Wouter (lightweight client-side routing)  
**State Management**: TanStack Query (React Query) for server state  
**UI Components**: shadcn/ui component library (Radix UI primitives with Tailwind CSS)  
**Design System**: Hybrid approach combining Linear and Material Design principles for a clean, data-focused interface  
**Styling**: Tailwind CSS with custom design tokens defined in CSS variables

**Rationale**: This stack provides a modern, type-safe development experience with excellent developer ergonomics. React Query eliminates the need for complex state management by handling server state synchronization automatically. The shadcn/ui components provide consistent, accessible UI elements without the overhead of a full component library.

**Key Pages**:
- Home (`/`): ASIN input and optimization results display
- History (`/history`): Table view of all past optimizations with search functionality

**Form Handling**: React Hook Form with Zod validation for type-safe form inputs and validation

### Backend Architecture

**Runtime**: Node.js with Express  
**Language**: TypeScript (ES modules)  
**API Design**: RESTful endpoints

**Core Endpoints**:
- `POST /api/optimize`: Accepts ASIN, scrapes product data, runs AI optimization, stores result
- `GET /api/optimizations`: Returns all optimization history
- `GET /api/optimizations/:asin`: Returns optimization history for specific ASIN

**Rationale**: Express provides a minimal, flexible foundation for building REST APIs. TypeScript ensures type safety across the full stack by sharing types between client and server via the `shared/` directory.

**Error Handling**: Graceful fallback to mock data when scraping fails; comprehensive validation using Zod schemas

### Data Storage

**Database**: PostgreSQL  
**ORM**: Drizzle ORM with Drizzle Kit for migrations  
**Schema Design**:
- `users` table: Basic user authentication structure (id, username, password)
- `optimizations` table: Stores original and optimized product data with timestamps

**Key Schema Fields**:
- ASIN (varchar)
- Original content (title, bullet points array, description)
- Optimized content (title, bullet points array, description)
- Keyword suggestions (array)
- Created timestamp for history tracking

**Rationale**: Drizzle ORM provides type-safe database queries with minimal overhead. PostgreSQL offers robust array support for storing bullet points and keywords, avoiding the need for junction tables. The schema supports multiple optimizations per ASIN for tracking improvements over time.

### External Dependencies

**AI Service**: OpenRouter API  
**Model**: Google Gemini 2.0 Flash (via OpenRouter)  
**Integration Pattern**: Direct HTTP API calls with fallback to mock data

**Prompt Engineering Strategy**:
- System prompt establishes AI as Amazon listing optimization expert
- Emphasizes keyword optimization while maintaining readability
- Enforces Amazon compliance guidelines
- Structured JSON response format for reliable parsing

**Rationale**: OpenRouter provides access to multiple AI models through a single API, offering flexibility to switch models without code changes. Gemini 2.0 Flash offers a good balance of speed and quality for text generation tasks.

**Web Scraping**: Cheerio for HTML parsing  
**Target**: Amazon product pages (`amazon.com/dp/{ASIN}`)  
**Extraction Strategy**: CSS selectors targeting specific Amazon page elements (title, bullet points, description)  
**Fallback**: Mock data generation when scraping fails (Amazon bot detection, network issues)

**Rationale**: Cheerio provides jQuery-like syntax for server-side HTML parsing without the overhead of a headless browser. The fallback mechanism ensures the application remains functional even when Amazon blocks requests.

**Additional Services**:
- **Build System**: Vite for frontend bundling, esbuild for server bundling
- **Development Tools**: Replit-specific plugins for dev banner, error overlay, and cartographer
- **Font Loading**: Google Fonts CDN (Inter, JetBrains Mono)

**Design Tokens**: Custom CSS variables for theming with light/dark mode support

### Authentication & Session Management

**Note**: User authentication infrastructure is present in the schema but not currently implemented in routes. The system currently operates without user authentication, treating all optimizations as public/shared.