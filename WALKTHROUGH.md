# Complete Code Walkthrough & Implementation Guide

## 🎯 Where to Start?

**Start with the BACKEND first**, then move to the frontend. Here's why:
1. Backend defines the API contract
2. Frontend consumes the backend API
3. Understanding backend architecture helps you build better frontends

---

## 📚 Table of Contents

1. [Backend Walkthrough](#backend-walkthrough)
2. [Frontend Walkthrough](#frontend-walkthrough)
3. [Implementation Order](#implementation-order)
4. [When to Edit What](#when-to-edit-what)

---

# Backend Walkthrough

## 🏗️ Backend Architecture Overview

```
backend/src/
├── domain/           # Pure business logic (NO dependencies)
├── application/      # Use cases & business orchestration
├── infrastructure/   # External services (DB, Cache, etc.)
└── presentation/     # HTTP layer (Controllers, Routes)
```

**Think of it like building a house:**
- **Domain** = Foundation (core business rules)
- **Application** = Structure (how things work together)
- **Infrastructure** = Utilities (plumbing, electricity)
- **Presentation** = Exterior (what people see)

---

## Step 1: Domain Layer (Start Here!)

### Why Start Here?
- **No dependencies** - Pure TypeScript
- **Core business logic** - Everything else depends on this
- **Easy to understand** - Just business rules

### 1.1 Domain Entities

**File: `domain/entities/User.ts`**

```typescript
// This is a PURE business object - no database, no HTTP, nothing external
export class User {
  // Private constructor - forces use of static factory method
  private constructor(
    public readonly id: string,        // Read-only properties
    public readonly email: string,
    public readonly name: string | null,
    public readonly password: string,
    public readonly createdAt: Date,
    public readonly updatedAt: Date
  ) {}

  // Factory method - creates User instances
  static create(...) {
    return new User(...);
  }

  // Business logic method - domain rules
  updateName(name: string): User {
    return new User(...); // Returns NEW instance (immutable)
  }

  // Validation - business rule
  static validateEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }
}
```

**What this does:**
- Defines what a User IS in your business
- Contains business rules (email validation)
- Immutable (creates new instances, doesn't modify)
- No database code, no HTTP code - just business logic

**When to edit:**
- Add new user properties
- Add business rules (e.g., "user must be 18+")
- Change validation logic

### 1.2 Repository Interfaces

**File: `domain/repositories/IUserRepository.ts`**

```typescript
// This is a CONTRACT - defines what operations we need
// Doesn't say HOW, just WHAT
export interface IUserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findAll(): Promise<User[]>;
  create(user: User): Promise<User>;
  update(id: string, user: Partial<User>): Promise<User | null>;
  delete(id: string): Promise<boolean>;
}
```

**What this does:**
- Defines WHAT operations we need (not HOW)
- Domain layer doesn't care if it's PostgreSQL or MongoDB
- Use cases depend on this interface, not implementations

**When to edit:**
- Need new operations (e.g., `findByRole`)
- Change method signatures

**Key Concept:** This is the **Dependency Inversion Principle** - depend on abstractions (interfaces), not concrete implementations.

---

## Step 2: Application Layer

### 2.1 DTOs (Data Transfer Objects)

**File: `application/dtos/CreateUserDTO.ts`**

```typescript
import { z } from 'zod';

// Schema defines validation rules
export const CreateUserDTOSchema = z.object({
  email: z.string().email('Invalid email format'),
  name: z.string().min(1, 'Name is required').optional(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

// TypeScript type inferred from schema
export type CreateUserDTO = z.infer<typeof CreateUserDTOSchema>;
```

**What this does:**
- Validates incoming data from HTTP requests
- Type-safe (TypeScript knows the shape)
- Reusable validation rules

**When to edit:**
- Add/remove fields
- Change validation rules
- Add custom validators

### 2.2 Commands (CQRS - Write Operations)

**File: `application/commands/CreateUserCommand.ts`**

```typescript
// Command = "Do something" (write operation)
export class CreateUserCommand {
  constructor(public readonly data: CreateUserDTO) {}
}
```

**What this does:**
- Represents an intent to create a user
- Carries the data needed
- Part of CQRS pattern (separates reads from writes)

**When to edit:**
- Change what data is needed
- Add metadata (e.g., who requested it)

### 2.3 Queries (CQRS - Read Operations)

**File: `application/queries/GetUserQuery.ts`**

```typescript
// Query = "Get something" (read operation)
export class GetUserQuery {
  constructor(public readonly userId: string) {}
}
```

**What this does:**
- Represents a request for data
- Separates read operations from write operations

**When to edit:**
- Add filters (e.g., `includePosts: boolean`)
- Change parameters

### 2.4 Use Cases (Business Logic Orchestration)

**File: `application/use-cases/CreateUserUseCase.ts`**

```typescript
export class CreateUserUseCase {
  // Depends on INTERFACE, not implementation (Dependency Inversion)
  constructor(private userRepository: IUserRepository) {}

  async execute(command: CreateUserCommand): Promise<Result<User, Error>> {
    // 1. Validate business rules
    if (!User.validateEmail(command.data.email)) {
      return { success: false, error: new Error('Invalid email') };
    }

    // 2. Check if user exists (business rule)
    const existing = await this.userRepository.findByEmail(command.data.email);
    if (existing) {
      return { success: false, error: new Error('User exists') };
    }

    // 3. Hash password (security)
    const hashedPassword = await bcrypt.hash(command.data.password, 10);

    // 4. Create domain entity
    const user = User.create(
      randomUUID(),
      command.data.email,
      command.data.name || null,
      hashedPassword
    );

    // 5. Save via repository
    const createdUser = await this.userRepository.create(user);

    // 6. Return result
    return { success: true, data: createdUser };
  }
}
```

**What this does:**
- Orchestrates the business logic
- Uses repository interface (doesn't know about PostgreSQL/MongoDB)
- Returns Result type (success/error pattern)
- Single Responsibility: Only creates users

**When to edit:**
- Change business rules
- Add new steps (e.g., send welcome email)
- Modify validation logic

**Key Concepts:**
- **Single Responsibility**: Only does one thing (create user)
- **Dependency Inversion**: Depends on interface, not implementation

---

## Step 3: Infrastructure Layer

### 3.1 Database Strategy Pattern

**File: `infrastructure/database/strategies/DatabaseStrategy.ts`**

```typescript
// Strategy interface - defines contract
export interface DatabaseStrategy {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  isConnected(): boolean;
}
```

**File: `infrastructure/database/strategies/PostgreSQLStrategy.ts`**

```typescript
// Concrete strategy - PostgreSQL implementation
export class PostgreSQLStrategy implements DatabaseStrategy {
  private client: PrismaClient | null = null;

  async connect(): Promise<void> {
    this.client = new PrismaClient();
    await this.client.$connect();
  }

  getClient(): PrismaClient {
    return this.client; // Returns Prisma client
  }
}
```

**File: `infrastructure/database/strategies/MongoDBStrategy.ts`**

```typescript
// Concrete strategy - MongoDB implementation
export class MongoDBStrategy implements DatabaseStrategy {
  private client: MongoClient | null = null;

  async connect(): Promise<void> {
    this.client = new MongoClient(this.uri);
    await this.client.connect();
  }

  getDb(): Db {
    return this.client.db(this.dbName); // Returns MongoDB client
  }
}
```

**What this does:**
- Allows switching databases without changing business logic
- **Strategy Pattern**: Different algorithms (PostgreSQL vs MongoDB) for same task
- **Open/Closed Principle**: Can add new databases without modifying existing code

**When to edit:**
- Add new database support (e.g., MySQL)
- Change connection logic
- Add connection pooling

### 3.2 Repository Implementations

**File: `infrastructure/repositories/PostgreSQLUserRepository.ts`**

```typescript
// Implements the interface from domain layer
export class PostgreSQLUserRepository implements IUserRepository {
  constructor(private dbStrategy: PostgreSQLStrategy) {}

  async findById(id: string): Promise<User | null> {
    // 1. Query database using Prisma
    const user = await this.dbStrategy.getClient().user.findUnique({
      where: { id },
    });

    // 2. Convert database model to domain entity
    if (!user) return null;
    return User.create(
      user.id,
      user.email,
      user.name,
      user.password,
      user.createdAt,
      user.updatedAt
    );
  }

  // ... other methods
}
```

**What this does:**
- **Concrete implementation** of `IUserRepository`
- Converts database models ↔ domain entities
- Handles all PostgreSQL-specific code
- Domain layer doesn't know this exists!

**When to edit:**
- Change database queries
- Add database-specific optimizations
- Handle database errors

**Key Concept:** This is the **Repository Pattern** - abstracts data access.

### 3.3 Cache Service

**File: `infrastructure/cache/RedisCacheService.ts`**

```typescript
export class RedisCacheService implements ICacheService {
  private client: RedisClientType;

  async get<T>(key: string): Promise<T | null> {
    const value = await this.client.get(key);
    return value ? JSON.parse(value) : null;
  }

  async set(key: string, value: unknown, ttl?: number): Promise<void> {
    const stringValue = JSON.stringify(value);
    if (ttl) {
      await this.client.setEx(key, ttl, stringValue); // With expiration
    } else {
      await this.client.set(key, stringValue);
    }
  }
}
```

**What this does:**
- Wraps Redis operations
- Provides caching interface
- Can be swapped with other cache implementations

**When to edit:**
- Change caching strategy
- Add new cache operations
- Switch to different cache (e.g., Memcached)

---

## Step 4: Presentation Layer

### 4.1 Controllers

**File: `presentation/controllers/AuthController.ts`**

```typescript
export class AuthController {
  // Receives use cases via dependency injection
  constructor(
    private createUserUseCase: CreateUserUseCase,
    private loginUseCase: LoginUseCase,
    private refreshTokenUseCase: RefreshTokenUseCase,
    private cacheService: ICacheService
  ) {}

  register = async (req: Request, res: Response, next: NextFunction) => {
    try {
      // 1. Validate DTO (Zod validation)
      const validatedData = CreateUserDTOSchema.parse(req.body);

      // 2. Create command
      const command = new CreateUserCommand(validatedData);

      // 3. Execute use case
      const result = await this.createUserUseCase.execute(command);

      // 4. Handle result
      if (!result.success) {
        throw new AppError(400, result.error?.message);
      }

      // 5. Cache user data
      await this.cacheService.set(`user:${result.data!.id}`, {...}, 3600);

      // 6. Return HTTP response
      res.status(201).json({
        success: true,
        data: { id: result.data!.id, email: result.data!.email }
      });
    } catch (error) {
      next(error); // Pass to error middleware
    }
  };
}
```

**What this does:**
- Handles HTTP requests/responses
- Validates input (DTO)
- Calls use cases
- Handles errors
- Returns JSON responses

**When to edit:**
- Change API response format
- Add new endpoints
- Modify validation
- Add logging

**Key Concept:** Controllers are thin - they just coordinate, business logic is in use cases.

### 4.2 Middleware

**File: `presentation/middleware/auth.middleware.ts`**

```typescript
export const authMiddleware = (jwtSecret: string) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    // 1. Extract token from header
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // 2. Verify token
    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, jwtSecret);

    // 3. Attach user info to request
    req.userId = decoded.userId;
    req.userEmail = decoded.email;

    // 4. Continue to next middleware/route
    next();
  };
};
```

**What this does:**
- Runs before route handlers
- Validates JWT tokens
- Adds user info to request
- Protects routes

**When to edit:**
- Change authentication logic
- Add role-based access
- Modify token validation

### 4.3 Routes

**File: `presentation/routes/auth.routes.ts`**

```typescript
export const createAuthRoutes = (authController: AuthController) => {
  const router = Router();

  // Define routes
  router.post('/register', authRateLimiter, authController.register);
  router.post('/login', authRateLimiter, authController.login);
  router.post('/refresh', authController.refreshToken);

  return router;
};
```

**What this does:**
- Defines API endpoints
- Applies middleware (rate limiting)
- Connects routes to controllers

**When to edit:**
- Add new routes
- Change route paths
- Add/remove middleware

---

## Step 5: Dependency Injection Container

**File: `infrastructure/di/container.ts`**

```typescript
export class DIContainer {
  private userRepository: IUserRepository;
  private postRepository: IPostRepository;

  async initialize() {
    // 1. Initialize database based on strategy
    const strategy = this.dbStrategy === 'postgresql' 
      ? new PostgreSQLStrategy() 
      : new MongoDBStrategy();
    await strategy.connect();

    // 2. Create repositories based on strategy
    if (this.dbStrategy === 'postgresql') {
      this.userRepository = new PostgreSQLUserRepository(strategy);
    } else {
      this.userRepository = new MongoDBUserRepository(strategy);
    }

    // 3. Initialize cache
    this.cacheService = new RedisCacheService(...);
    await this.cacheService.connect();
  }

  // Factory methods - create use cases
  getCreateUserUseCase() {
    return new CreateUserUseCase(this.userRepository);
  }

  // Factory methods - create controllers
  getAuthController(...) {
    return new AuthController(
      this.getCreateUserUseCase(),
      this.getLoginUseCase(...),
      this.getRefreshTokenUseCase(...),
      this.cacheService
    );
  }
}
```

**What this does:**
- **Dependency Injection**: Manages all dependencies
- **Factory Pattern**: Creates instances
- **Configuration**: Chooses implementations based on config
- **Single Source of Truth**: All wiring happens here

**When to edit:**
- Add new use cases
- Add new controllers
- Change dependency wiring
- Add new services

**Key Concept:** This is **Inversion of Control** - container manages dependencies instead of classes creating them.

---

## Step 6: Entry Point

**File: `index.ts`**

```typescript
async function startServer() {
  // 1. Initialize DI container
  const container = new DIContainer(...);
  await container.initialize();

  // 2. Get controllers
  const authController = container.getAuthController(...);
  const postController = container.getPostController();

  // 3. Setup routes
  app.use('/api/auth', createAuthRoutes(authController));
  app.use('/api/posts', createPostRoutes(postController, authMiddleware(...)));

  // 4. Start server
  app.listen(PORT);
}
```

**What this does:**
- Bootstraps the application
- Initializes dependencies
- Sets up routes
- Starts HTTP server

**When to edit:**
- Add new route groups
- Change server configuration
- Add startup logic

---

# Frontend Walkthrough

## 🏗️ Frontend Architecture Overview

```
frontend/src/
├── services/api/    # API communication layer
├── store/           # State management
├── components/      # UI components
├── utils/          # Utilities (retry, debounce, offline)
└── app/            # Next.js pages
```

**Key Principle:** Components NEVER call API directly - always through services!

---

## Step 1: API Client (Foundation)

**File: `services/api/client.ts`**

```typescript
class ApiClient {
  private client: AxiosInstance;

  constructor(baseURL: string) {
    this.client = axios.create({
      baseURL,
      timeout: 10000,
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // REQUEST INTERCEPTOR - runs before every request
    this.client.interceptors.request.use((config) => {
      // Add auth token to every request
      const token = offlineStorage.getItem('accessToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // RESPONSE INTERCEPTOR - runs after every response
    this.client.interceptors.response.use(
      (response) => response, // Success - pass through
      async (error) => {
        // 401 = Unauthorized (token expired)
        if (error.response?.status === 401) {
          // Try to refresh token
          const newToken = await this.refreshAccessToken();
          // Retry original request with new token
          error.config.headers.Authorization = `Bearer ${newToken}`;
          return this.client(error.config);
        }
        return Promise.reject(error);
      }
    );
  }

  // Methods with automatic retry
  async get<T>(url: string): Promise<T> {
    return retry(async () => {
      const response = await this.client.get<T>(url);
      return response.data;
    });
  }
}
```

**What this does:**
- Centralized HTTP client
- Automatically adds auth tokens
- Handles token refresh on 401
- Automatic retry on failure
- **Single source** for all API calls

**When to edit:**
- Change timeout
- Add new interceptors
- Modify retry logic
- Add request/response transformation

**Key Concept:** This ensures **always working API** - handles failures automatically.

---

## Step 2: Service Layer

**File: `services/api/auth.service.ts`**

```typescript
export class AuthService {
  // Components call this, NOT apiClient directly!
  async login(email: string, password: string): Promise<ApiResponse<User>> {
    try {
      // 1. Call API
      const response = await apiClient.post('/api/auth/login', {
        email,
        password,
      });

      // 2. Store tokens locally
      if (response.success && response.data) {
        offlineStorage.setItem('accessToken', response.data.accessToken);
        offlineStorage.setItem('refreshToken', response.data.refreshToken);
        offlineStorage.setItem('user', response.data.user);
      }

      // 3. Return formatted response
      return {
        success: response.success,
        data: response.data?.user,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }
}
```

**What this does:**
- **Abstraction layer** - components don't know about HTTP
- Handles token storage
- Formats responses consistently
- Error handling

**When to edit:**
- Change API endpoints
- Add new auth operations
- Modify token handling
- Add caching logic

**Key Principle:** **Separation of Concerns** - components don't know about HTTP details.

---

## Step 3: State Management

**File: `store/authStore.ts`**

```typescript
export const useAuthStore = create<AuthState>((set) => ({
  // State
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  // Actions
  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null }); // Update state

    // Call service (NOT API directly!)
    const response = await authService.login(email, password);

    if (response.success) {
      set({
        user: response.data,
        isAuthenticated: true,
        isLoading: false,
      });
    } else {
      set({
        isLoading: false,
        error: response.error,
      });
    }
  },
}));
```

**What this does:**
- Manages application state
- Provides actions to update state
- Components subscribe to state changes
- **Single source of truth** for auth state

**When to edit:**
- Add new state properties
- Add new actions
- Change state structure
- Add computed values

**Key Concept:** **State Management** - centralized state, components react to changes.

---

## Step 4: Utilities

### 4.1 Retry Utility

**File: `utils/retry.ts`**

```typescript
export async function retry<T>(
  fn: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn(); // Try the function
    } catch (error) {
      if (attempt === maxAttempts) throw error; // Last attempt failed

      // Wait before retry (exponential backoff)
      const delay = initialDelay * Math.pow(2, attempt - 1);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
}
```

**What this does:**
- Retries failed operations
- Exponential backoff (waits longer each time)
- Configurable attempts
- **Ensures API calls succeed** even with network issues

**When to edit:**
- Change retry strategy
- Modify backoff algorithm
- Add custom retry conditions

### 4.2 Debounce Utility

**File: `utils/debounce.ts`**

```typescript
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;

  return function executedFunction(...args: Parameters<T>) {
    // Clear previous timeout
    if (timeout) clearTimeout(timeout);

    // Set new timeout
    timeout = setTimeout(() => {
      func(...args); // Execute after wait time
    }, wait);
  };
}
```

**What this does:**
- Delays function execution
- Cancels previous calls if new one comes
- Prevents excessive API calls (e.g., search as you type)

**When to edit:**
- Change delay logic
- Add immediate execution option

### 4.3 Offline Storage

**File: `utils/offline.ts`**

```typescript
export class OfflineStorage {
  setItem(key: string, value: any): void {
    localStorage.setItem(key, JSON.stringify(value));
  }

  getItem<T>(key: string): T | null {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : null;
  }
}
```

**What this does:**
- Wraps localStorage
- Handles JSON serialization
- **Offline-first** - data persists

**When to edit:**
- Change storage mechanism
- Add encryption
- Modify serialization

---

## Step 5: Components

**File: `components/ErrorBoundary.tsx`**

```typescript
export class ErrorBoundary extends Component {
  state = { hasError: false, error: null };

  // Catches React errors
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return <ErrorUI error={this.state.error} />;
    }
    return this.props.children;
  }
}
```

**What this does:**
- Catches React component errors
- Prevents entire app from crashing
- Shows user-friendly error UI

**When to edit:**
- Change error UI
- Add error reporting
- Modify error handling

---

## Step 6: Pages

**File: `app/login/page.tsx`**

```typescript
export default function LoginPage() {
  // Get state and actions from store
  const { login, isLoading, error } = useAuthStore();
  const [email, setEmail] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Call store action (which calls service, which calls API)
    await login(email, password);
  };

  return (
    <form onSubmit={handleSubmit}>
      <input value={email} onChange={(e) => setEmail(e.target.value)} />
      <button disabled={isLoading}>Login</button>
    </form>
  );
}
```

**What this does:**
- UI component
- Uses store for state/actions
- **Never calls API directly** - always through store → service → API client

**When to edit:**
- Change UI
- Add form fields
- Modify validation
- Add new features

**Key Principle:** Components are **presentation only** - no business logic, no API calls.

---

# Implementation Order

## 🎯 Backend Implementation Order

### Phase 1: Foundation (Start Here!)

1. **Domain Entities** (`domain/entities/`)
   - Define what your business objects are
   - Pure TypeScript, no dependencies
   - Example: `User.ts`, `Post.ts`

2. **Repository Interfaces** (`domain/repositories/`)
   - Define what operations you need
   - Example: `IUserRepository.ts`

### Phase 2: Business Logic

3. **DTOs** (`application/dtos/`)
   - Define data validation
   - Example: `CreateUserDTO.ts`

4. **Commands & Queries** (`application/commands/`, `application/queries/`)
   - CQRS pattern
   - Example: `CreateUserCommand.ts`, `GetUserQuery.ts`

5. **Use Cases** (`application/use-cases/`)
   - Business logic orchestration
   - Example: `CreateUserUseCase.ts`

### Phase 3: Infrastructure

6. **Database Strategies** (`infrastructure/database/strategies/`)
   - Database connection logic
   - Example: `PostgreSQLStrategy.ts`

7. **Repositories** (`infrastructure/repositories/`)
   - Implement repository interfaces
   - Example: `PostgreSQLUserRepository.ts`

8. **Cache Service** (`infrastructure/cache/`)
   - Caching implementation
   - Example: `RedisCacheService.ts`

### Phase 4: API Layer

9. **Middleware** (`presentation/middleware/`)
   - Auth, rate limiting, error handling
   - Example: `auth.middleware.ts`

10. **Controllers** (`presentation/controllers/`)
    - HTTP request handlers
    - Example: `AuthController.ts`

11. **Routes** (`presentation/routes/`)
    - API endpoint definitions
    - Example: `auth.routes.ts`

### Phase 5: Wiring

12. **DI Container** (`infrastructure/di/container.ts`)
    - Wire everything together

13. **Entry Point** (`index.ts`)
    - Bootstrap application

---

## 🎯 Frontend Implementation Order

### Phase 1: Foundation

1. **API Client** (`services/api/client.ts`)
   - HTTP client with interceptors
   - Retry logic

2. **Utilities** (`utils/`)
   - Retry, debounce, offline storage

### Phase 2: Services

3. **Service Layer** (`services/api/`)
   - Auth service, Post service
   - Abstraction over API client

### Phase 3: State

4. **State Stores** (`store/`)
   - Zustand stores
   - State management

### Phase 4: UI

5. **Components** (`components/`)
   - Reusable UI components
   - Error boundaries, skeletons

6. **Pages** (`app/`)
   - Next.js pages
   - User-facing UI

---

# When to Edit What

## 🔧 Backend Editing Guide

### Adding a New Feature (e.g., Comments)

1. **Domain Layer**
   - Create `Comment.ts` entity
   - Create `ICommentRepository.ts` interface

2. **Application Layer**
   - Create `CreateCommentDTO.ts`
   - Create `CreateCommentCommand.ts`
   - Create `CreateCommentUseCase.ts`

3. **Infrastructure Layer**
   - Create `PostgreSQLCommentRepository.ts`
   - Implement `ICommentRepository`

4. **Presentation Layer**
   - Create `CommentController.ts`
   - Create `comment.routes.ts`
   - Add routes to `index.ts`

5. **DI Container**
   - Wire up new use cases and controllers

### Modifying Existing Feature

- **Business Rules** → Edit use case
- **Validation** → Edit DTO schema
- **Database Query** → Edit repository
- **API Response** → Edit controller
- **New Endpoint** → Add route

### Changing Database

- **Switch Strategy** → Change `DB_STRATEGY` in `.env`
- **Add New DB** → Create new strategy class
- **No other changes needed!** (Repository pattern)

---

## 🔧 Frontend Editing Guide

### Adding New Feature

1. **Service** → Add method to service class
2. **Store** → Add state and actions
3. **Component** → Create UI component
4. **Page** → Add page route

### Modifying Existing Feature

- **API Call** → Edit service
- **State** → Edit store
- **UI** → Edit component/page
- **Error Handling** → Edit error boundary

### Adding New API Endpoint

1. Add method to API client (if needed)
2. Add method to service
3. Add action to store
4. Use in component

---

# Key Takeaways

## 🎓 Learning Path

1. **Start Simple**: Domain entities (no dependencies)
2. **Build Up**: Add layers one at a time
3. **Understand Patterns**: Each pattern solves a problem
4. **Practice**: Build small features first

## 🎯 Core Principles

1. **Separation of Concerns**: Each layer has one job
2. **Dependency Inversion**: Depend on interfaces
3. **Single Responsibility**: One class, one job
4. **Don't Repeat Yourself**: Reuse code

## 🚀 Next Steps

1. **Read the code** in the order above
2. **Trace a request** from HTTP → Controller → Use Case → Repository → DB
3. **Add a small feature** (e.g., delete post)
4. **Experiment** with changing implementations

Remember: **Good architecture makes code easy to change!**

