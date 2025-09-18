# CryptoAlerts

## Overview

CryptoAlerts is a gamified quest system designed as a Telegram mini-app that allows users to manage character attributes, complete quests, and track progress through an RPG-style interface. The application combines personal productivity management with gaming elements, featuring a character progression system with XP, levels, and customizable attributes. Users can organize tasks into quest groups, complete quests to earn rewards, and manage their character's growth through an intuitive dashboard.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Components**: Comprehensive component library built on Radix UI primitives with shadcn/ui styling system
- **Styling**: Tailwind CSS with dark theme support and custom CSS variables for consistent theming
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Animations**: Framer Motion for smooth UI transitions and interactions
- **Form Handling**: React Hook Form with Zod validation for type-safe form management

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules for modern JavaScript features
- **API Design**: RESTful API with structured route organization and consistent error handling
- **Development**: Hot module replacement with Vite integration for seamless development workflow
- **Error Handling**: Centralized error handling middleware with structured error responses

### Database Layer
- **ORM**: Drizzle ORM with PostgreSQL support for type-safe database operations
- **Database**: PostgreSQL with Neon serverless database provider
- **Schema Management**: Type-safe schema definitions with automatic TypeScript generation
- **Migrations**: Drizzle Kit for database migrations and schema management
- **Storage Pattern**: Repository pattern with interface-based storage abstraction supporting both memory and database implementations

### Data Models
- **Users**: Single-user profile system with character progression (XP, levels, available points)
- **Character Attributes**: Five-attribute system (physique, mental, success, social, skills) with customizable point allocation
- **Quest System**: Hierarchical organization with quest groups and individual quests
- **Quest Features**: Difficulty ranking (E-SSS), XP rewards, attribute bonuses, recurring quest support, deadline management
- **Progress Tracking**: Quest completion states with archive functionality and progress persistence
- **Notes System**: Personal note-taking with full CRUD operations
- **System Settings**: Global configuration for XP limits, attribute caps, and quest reset intervals

### Authentication & Integration
- **Telegram Integration**: Seamless Telegram Web App integration with user identification via Telegram ID
- **Session Management**: Express session handling with PostgreSQL session store
- **Theme Support**: Dark/light theme toggle with localStorage persistence

### Real-time Features
- **Progress Tracking**: Live updates for quest completion and attribute changes
- **Character Visualization**: Custom radar chart component for attribute display using HTML5 Canvas
- **Responsive Design**: Mobile-first design optimized for Telegram mini-app usage

## External Dependencies

### Database & Storage
- **PostgreSQL**: Primary database with Neon serverless hosting
- **Drizzle ORM**: Type-safe database operations and schema management
- **Connect PG Simple**: PostgreSQL session store for Express sessions

### UI & Styling
- **Radix UI**: Headless UI primitives for accessible component foundation
- **Tailwind CSS**: Utility-first CSS framework with custom design system
- **Framer Motion**: Animation library for smooth transitions and interactions
- **Lucide React**: Icon library for consistent iconography

### Development & Build Tools
- **Vite**: Fast build tool and development server
- **TypeScript**: Type safety and enhanced developer experience
- **ESBuild**: Fast JavaScript bundler for production builds

### Form & Validation
- **React Hook Form**: Performant form library with minimal re-renders
- **Zod**: Runtime type validation and schema definition
- **Hookform Resolvers**: Integration between React Hook Form and Zod

### Third-party Services
- **Telegram Web App SDK**: Integration with Telegram mini-app platform
- **Date-fns**: Date manipulation and formatting utilities
- **Nanoid**: Unique ID generation for database records

### Development Environment
- **Replit**: Cloud development environment with integrated database provisioning
- **Node.js**: Server runtime environment
- **Express.js**: Web application framework for API endpoints