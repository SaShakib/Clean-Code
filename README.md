# Production-Grade Full-Stack Application

A comprehensive, production-ready application demonstrating best practices in modern web development with React, Next.js, Node.js, Prisma, and Redis.

## 📚 Documentation Guide

**New to this codebase? Start here:**

1. **[WALKTHROUGH.md](./WALKTHROUGH.md)** - Complete step-by-step walkthrough explaining every part of the code
2. **[QUICK_REFERENCE.md](./QUICK_REFERENCE.md)** - Quick cheat sheet for when you're coding
3. **[CODE_FLOW.md](./CODE_FLOW.md)** - Visual diagrams showing how data flows through the system
4. **[IMPLEMENTATION_CHECKLIST.md](./IMPLEMENTATION_CHECKLIST.md)** - Checklist for building new features
5. **[SETUP.md](./SETUP.md)** - Detailed setup instructions
6. **[ARCHITECTURE.md](./ARCHITECTURE.md)** - Deep dive into architecture and SOLID principles

**Recommended reading order:**
1. Start with **WALKTHROUGH.md** to understand the codebase
2. Use **QUICK_REFERENCE.md** while coding
3. Refer to **CODE_FLOW.md** when debugging
4. Follow **IMPLEMENTATION_CHECKLIST.md** when adding features

## Architecture Overview

### Backend Architecture

The backend follows **SOLID principles**, **Domain-Driven Design (DDD)**, **CQRS**, and **Repository Pattern**:

#### Layers:

1. **Domain Layer** (`domain/`)
   - Pure business logic entities
   - Repository interfaces (abstractions)
   - No infrastructure dependencies

2. **Application Layer** (`application/`)
   - Use cases (business logic orchestration)
   - DTOs with Zod validation
   - Commands (CQRS - write operations)
   - Queries (CQRS - read operations)

3. **Infrastructure Layer** (`infrastructure/`)
   - Database implementations (PostgreSQL/MongoDB)
   - Redis caching
   - Repository concrete implementations
   - Strategy pattern for database switching

4. **Presentation Layer** (`presentation/`)
   - Controllers
   - Routes
   - Middleware (auth, rate limiting, error handling)

#### SOLID Principles Demonstrated:

- **S**ingle Responsibility: Each class has one reason to change
- **O**pen/Closed: Strategy pattern allows extension without modification
- **L**iskov Substitution: Repository interfaces ensure substitutability
- **I**nterface Segregation: Focused interfaces (IUserRepository, IPostRepository)
- **D**ependency Inversion: Depend on abstractions, not concretions

#### Design Patterns:

- **Repository Pattern**: Abstracts data access
- **Strategy Pattern**: Database switching (PostgreSQL ↔ MongoDB)
- **CQRS**: Separation of commands and queries
- **Dependency Injection**: DI Container manages dependencies

### Frontend Architecture

The frontend follows **separation of concerns** with a clean architecture:

#### Structure:

1. **Services** (`services/api/`)
   - API client with retry logic
   - Service layer (auth, posts)
   - No direct API calls from components

2. **State Management** (`store/`)
   - Zustand for state management
   - Persistent storage for offline-first

3. **Components** (`components/`)
   - Reusable UI components
   - Error boundaries
   - Skeleton loaders

4. **Utils** (`utils/`)
   - Retry with exponential backoff
   - Debounce utilities
   - Offline-first storage

#### Features:

- ✅ **Retry Mechanism**: Automatic retry with exponential backoff
- ✅ **Auth & Refresh Tokens**: JWT with automatic token refresh
- ✅ **Debounce**: Input validation and search debouncing
- ✅ **Skeleton Loading**: Loading states for better UX
- ✅ **Caching**: Client-side caching with TTL
- ✅ **Error Boundaries**: Graceful error handling
- ✅ **Offline-First**: Works offline with queue for sync
- ✅ **Always Working API**: Retry logic ensures API calls succeed

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL (or MongoDB)
- Redis
- npm or yarn

### Installation

1. **Clone and install dependencies:**

```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

2. **Set up environment variables:**

```bash
# Backend
cd backend
cp .env.example .env
# Edit .env with your configuration

# Frontend
cd ../frontend
cp .env.example .env
# Edit .env with your API URL
```

3. **Set up database:**

```bash
cd backend

# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate
```

4. **Start Redis:**

```bash
# Using Docker
docker run -d -p 6379:6379 redis

# Or install and run locally
redis-server
```

5. **Run the application:**

```bash
# From root directory - runs both backend and frontend
npm run dev

# Or run separately:
# Backend
cd backend && npm run dev

# Frontend (in another terminal)
cd frontend && npm run dev
```

## Environment Variables

### Backend (.env)

```env
PORT=3001
NODE_ENV=development

# Database
DATABASE_URL="postgresql://user:password@localhost:5432/production_db"
MONGODB_URI="mongodb://localhost:27017/production_db"
DB_STRATEGY=postgresql  # or mongodb

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# JWT
JWT_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
```

### Frontend (.env)

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/refresh` - Refresh access token

### Posts

- `GET /api/posts` - Get all posts (cached)
- `GET /api/posts?authorId=:id` - Get posts by author
- `POST /api/posts` - Create post (requires auth)

## Database Strategy

The application supports switching between PostgreSQL and MongoDB using the Strategy pattern:

1. Set `DB_STRATEGY=postgresql` or `DB_STRATEGY=mongodb` in `.env`
2. The DI Container automatically initializes the correct repository implementations
3. No code changes needed - fully interchangeable!

## Key Features

### Backend

- ✅ SOLID principles throughout
- ✅ DDD with clear domain boundaries
- ✅ CQRS for read/write separation
- ✅ Repository pattern for data access
- ✅ Strategy pattern for database switching
- ✅ DTO validation with Zod
- ✅ Rate limiting
- ✅ Redis caching
- ✅ JWT authentication with refresh tokens
- ✅ Error handling middleware
- ✅ Clean architecture

### Frontend

- ✅ Separation of concerns (no API calls in components)
- ✅ Service layer for all API interactions
- ✅ State management with Zustand
- ✅ Retry mechanism with exponential backoff
- ✅ Automatic token refresh
- ✅ Debounce for inputs
- ✅ Skeleton loading states
- ✅ Client-side caching
- ✅ Error boundaries
- ✅ Offline-first strategy
- ✅ Protected routes

## Project Structure

```
.
├── backend/
│   ├── src/
│   │   ├── domain/           # Domain entities and interfaces
│   │   ├── application/      # Use cases, DTOs, Commands, Queries
│   │   ├── infrastructure/   # Database, cache, repositories
│   │   ├── presentation/     # Controllers, routes, middleware
│   │   └── shared/           # Shared types and utilities
│   ├── prisma/
│   │   └── schema.prisma     # Database schema
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── app/              # Next.js app router pages
│   │   ├── components/       # React components
│   │   ├── services/         # API service layer
│   │   ├── store/            # State management
│   │   ├── utils/            # Utilities (retry, debounce, offline)
│   │   └── types/            # TypeScript types
│   └── package.json
└── README.md
```

## Testing

```bash
# Backend tests (when implemented)
cd backend
npm test

# Frontend tests (when implemented)
cd frontend
npm test
```

## Production Deployment

1. Build both applications:

```bash
npm run build
```

2. Set production environment variables
3. Run database migrations
4. Start services:

```bash
# Backend
cd backend && npm start

# Frontend
cd frontend && npm start
```

## Best Practices Demonstrated

1. **Clean Code**: Readable, maintainable, well-organized
2. **SOLID Principles**: Applied throughout the codebase
3. **Design Patterns**: Repository, Strategy, CQRS
4. **Error Handling**: Comprehensive error boundaries and handling
5. **Security**: JWT auth, rate limiting, input validation
6. **Performance**: Caching, retry logic, offline support
7. **Scalability**: Modular architecture, interchangeable components
8. **Developer Experience**: TypeScript, clear structure, documentation

## License

MIT

