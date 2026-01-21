# RepoInsights - AI Repository Analysis Platform

## Overview

RepoInsights is an AI-powered web application that analyzes GitHub and GitLab repositories to generate business requirement documents from multiple stakeholder perspectives. The application transforms technical codebases into actionable insights for executives, product managers, technical architects, and operations teams.

## Recent Changes (January 2026)
- **Business Requirements Document (BRD)**: AI-generated formal BRD for each analyzed repository
  - Executive Summary with business value proposition
  - Project Scope: In-scope and out-of-scope items
  - Business Objectives with success criteria and priority levels
  - Functional Requirements with MoSCoW prioritization (Must/Should/Could/Won't Have)
  - Non-Functional Requirements by category with target metrics
  - Assumptions, Constraints, and Dependencies lists
  - Risk Assessment with impact levels and mitigation strategies
  - Timeline with phases, durations, and deliverables
  - New BRD tab in analysis page with comprehensive viewer
- **Groups Feature**: Added portfolio-level aggregate analysis across multiple repositories
  - Create groups to analyze patterns across related repos (microservices, product lines, etc.)
  - AI generates cross-repo insights, patterns, portfolio health scores, and prioritized actions
  - Groups page with creation dialog, status polling, and comprehensive analysis viewer
  - **Executive Dashboard** with key metrics for decision-making:
    - Technical Debt: Score percentage and trend (improving/stable/worsening)
    - Security Vulnerabilities: Critical/High/Medium/Low counts with summary
    - Outdated Dependencies: Total count and critical updates needing attention
    - Code Quality: Score percentage and letter grade (A-F)
    - Risk Assessment: Overall risk level with contributing factors and recommendations
- Fixed AI integration to use gpt-4o-mini model via Replit AI Integrations
- Added polling mechanism (3s for dashboard/groups, 2s for analysis page) to update UI when analysis completes
- Fixed severity/priority config crashes with proper null checking for unexpected AI response values
- Professional dark theme with blue primary color (HSL 217 91% 60%)

The core value proposition is solving the problem that "no one wants to look at technical documents" by generating perspective-specific views that speak directly to what different stakeholders care about:
- **Executive Summary**: Business impact, ROI, risks, competitive positioning
- **Product View**: Features, user impact, roadmap alignment
- **Technical Assessment**: Architecture, tech debt, security vulnerabilities
- **Operational View**: Deployment complexity, monitoring, support burden

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript
- **Routing**: Wouter (lightweight client-side routing)
- **State Management**: TanStack React Query for server state with automatic polling for analysis status updates
- **UI Components**: shadcn/ui component library with Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming (light/dark mode support)
- **Build Tool**: Vite with hot module replacement

The frontend follows a page-based architecture with reusable components:
- Dashboard for repository overview
- Analysis page for viewing generated perspectives
- Sidebar navigation with repository list

### Backend Architecture
- **Framework**: Express.js 5 with TypeScript
- **API Pattern**: RESTful JSON API with `/api/*` routes
- **AI Integration**: OpenAI API (via Replit AI Integrations) for generating perspective-based analysis
- **Background Processing**: Async analysis that updates repository status (pending → analyzing → completed/failed)

Key architectural decisions:
- Analysis runs asynchronously after repository submission to avoid blocking requests
- Frontend polls for status updates during analysis
- Each perspective (executive, product, technical, operational) has its own specialized prompt

### Data Storage
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Location**: `shared/schema.ts` for shared types between frontend and backend
- **Current Storage**: In-memory storage implementation (`MemStorage` class) with interface for future database migration
- **Database Ready**: Drizzle config points to `DATABASE_URL` environment variable for PostgreSQL

### Code Organization
```
client/           # React frontend
  src/
    components/   # UI components
    pages/        # Route pages
    hooks/        # Custom React hooks
    lib/          # Utilities and query client
server/           # Express backend
  routes.ts       # API route definitions
  storage.ts      # Data storage layer
  ai-agent.ts     # OpenAI integration for analysis
shared/           # Shared types and schemas
  schema.ts       # Zod schemas and TypeScript types
```

## External Dependencies

### AI Services
- **OpenAI API**: Used via Replit AI Integrations for generating repository analysis
  - Environment variables: `AI_INTEGRATIONS_OPENAI_API_KEY`, `AI_INTEGRATIONS_OPENAI_BASE_URL`
  - Used for perspective-specific document generation with structured JSON output

### Database
- **PostgreSQL**: Configured via `DATABASE_URL` environment variable
- **Drizzle Kit**: For database migrations (`npm run db:push`)

### Key NPM Packages
- `@tanstack/react-query`: Server state management with caching and polling
- `drizzle-orm` / `drizzle-zod`: Type-safe ORM with Zod schema integration
- `openai`: OpenAI API client
- `zod`: Runtime type validation for API requests
- `wouter`: Lightweight React router
- `react-hook-form`: Form handling with validation

### Replit Integrations
The project includes pre-built integration modules in `server/replit_integrations/` and `client/replit_integrations/`:
- Audio/voice chat capabilities
- Image generation
- Chat storage with conversation history
- Batch processing utilities with rate limiting