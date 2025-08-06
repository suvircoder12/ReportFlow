# Overview

Healing Journey is a mental health support application designed to help users navigate the grief process through journaling, timeline tracking, community support, and resource access. The application provides a compassionate digital space for users to document their healing journey, connect with others, and access crisis resources when needed.

## User Preferences

Preferred communication style: Simple, everyday language.

Authentication Requirements: Universal access without requiring external API keys or paid services. The platform should work for anyone worldwide without setup barriers.

## System Architecture

### Frontend Architecture
The application uses **React with TypeScript** for the frontend, built with Vite as the build tool. The UI is constructed using **shadcn/ui components** with Radix UI primitives, providing a consistent and accessible design system. The application implements client-side routing using **wouter** for navigation between different sections (journal, timeline, community, resources).

**State Management**: TanStack Query (React Query) handles server state management, caching, and data synchronization. Local component state is managed with React hooks.

**Styling**: Tailwind CSS provides utility-first styling with custom CSS variables for theming. The design system includes healing-focused colors (purple, blue, green, orange, pink) and rainbow gradients to create a supportive visual environment.

**Animation**: Framer Motion provides smooth animations and transitions to enhance the user experience, particularly for floating particles and page transitions.

### Backend Architecture
The backend is built with **Express.js** serving as a REST API. The application follows a traditional MVC pattern with clear separation of concerns:

- **Routes Layer** (`server/routes.ts`): Handles HTTP endpoints for authentication, journal entries, timeline milestones, community posts, and progress reports
- **Storage Layer** (`server/storage.ts`): Abstracts database operations with a well-defined interface for data access
- **Database Layer** (`server/db.ts`): Manages database connections using Drizzle ORM

**API Design**: RESTful endpoints with consistent error handling and JSON responses. All protected routes require authentication middleware.

### Authentication System
**Replit Auth Integration**: The application uses Replit's OpenID Connect (OIDC) authentication system with Passport.js strategy. Session management is handled through express-session with PostgreSQL session storage.

**Session Management**: Uses connect-pg-simple for storing sessions in PostgreSQL with a 7-day TTL. Sessions include secure cookies with httpOnly and secure flags.

**Authorization**: Middleware-based protection for authenticated routes, with automatic redirection to login for unauthorized access.

### Database Schema
**PostgreSQL with Drizzle ORM**: The schema supports the core features:

- **Users**: Basic user profile information from Replit Auth
- **Journal Entries**: Private/public entries with mood tracking and intensity scoring
- **Timeline Milestones**: Grief stage tracking with completion status
- **Community Posts**: Stage-based posts with upvoting and emoji reactions
- **Progress Reports**: User progress tracking over time
- **Crisis Resources**: Categorized support resources
- **Sessions**: Secure session storage for authentication

**Data Relationships**: Foreign key relationships ensure data integrity, with cascade deletion for user-related data.

### Development Architecture
**Monorepo Structure**: Single repository with shared TypeScript types and schemas between client and server through the `shared/` directory.

**Build Process**: Vite handles frontend bundling while esbuild manages backend compilation for production. The development server includes hot module replacement and error overlays.

**Type Safety**: Comprehensive TypeScript configuration with strict mode enabled. Shared types ensure consistency between frontend and backend data contracts.

## External Dependencies

### Database
- **Neon PostgreSQL**: Serverless PostgreSQL database for production deployment
- **Drizzle ORM**: Type-safe database client with migration support
- **connect-pg-simple**: PostgreSQL session store for Express sessions

### Authentication
- **Replit Auth**: OAuth 2.0/OIDC authentication service
- **Passport.js**: Authentication middleware with OpenID Connect strategy
- **openid-client**: OIDC client library for Replit integration

### UI Framework
- **Radix UI**: Headless UI components for accessibility and consistency
- **shadcn/ui**: Pre-built component library built on Radix UI
- **Tailwind CSS**: Utility-first CSS framework
- **Framer Motion**: Animation library for smooth transitions

### Development Tools
- **Vite**: Frontend build tool with HMR support
- **TypeScript**: Type safety across the entire application
- **Zod**: Runtime type validation for API endpoints and forms
- **TanStack Query**: Server state management and caching

### Utilities
- **date-fns**: Date manipulation and formatting
- **clsx/tailwind-merge**: Conditional CSS class composition
- **memoizee**: Function memoization for performance optimization