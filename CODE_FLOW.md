# Code Flow Diagrams

## 🔄 Complete Request Flow

### User Registers Account

```
┌─────────────┐
│   Browser   │
│  (Frontend) │
└──────┬──────┘
       │
       │ 1. User fills form & clicks "Register"
       │
       ▼
┌─────────────────────┐
│  RegisterPage.tsx   │
│  (Component)        │
└──────┬──────────────┘
       │
       │ 2. handleSubmit()
       │    await register(email, password, name)
       │
       ▼
┌─────────────────────┐
│   authStore.ts      │
│   (State Store)     │
└──────┬──────────────┘
       │
       │ 3. set({ isLoading: true })
       │    await authService.register(...)
       │
       ▼
┌─────────────────────┐
│  auth.service.ts    │
│  (Service Layer)    │
└──────┬──────────────┘
       │
       │ 4. await apiClient.post('/api/auth/register', {...})
       │
       ▼
┌─────────────────────┐
│   client.ts         │
│   (API Client)      │
└──────┬──────────────┘
       │
       │ 5. Request Interceptor: Add auth token (if exists)
       │    POST http://localhost:3001/api/auth/register
       │
       ▼
┌─────────────────────────────────────────┐
│         Backend (Express)               │
└──────┬──────────────────────────────────┘
       │
       │ 6. Middleware: Rate Limiting
       │
       ▼
┌─────────────────────┐
│  auth.routes.ts     │
│  (Routes)           │
└──────┬──────────────┘
       │
       │ 7. POST /register → authController.register
       │
       ▼
┌─────────────────────┐
│  AuthController.ts  │
│  (Controller)       │
└──────┬──────────────┘
       │
       │ 8. Validate DTO (Zod)
       │    CreateUserDTOSchema.parse(req.body)
       │
       │ 9. Create Command
       │    new CreateUserCommand(validatedData)
       │
       │ 10. Execute Use Case
       │     await createUserUseCase.execute(command)
       │
       ▼
┌─────────────────────┐
│ CreateUserUseCase.ts │
│  (Use Case)          │
└──────┬──────────────┘
       │
       │ 11. Validate email (business rule)
       │     User.validateEmail(email)
       │
       │ 12. Check if user exists
       │     await userRepository.findByEmail(email)
       │
       │ 13. Hash password
       │     bcrypt.hash(password, 10)
       │
       │ 14. Create User entity
       │     User.create(id, email, name, hashedPassword)
       │
       │ 15. Save to database
       │     await userRepository.create(user)
       │
       ▼
┌──────────────────────────────┐
│ PostgreSQLUserRepository.ts  │
│  (Repository)                │
└──────┬───────────────────────┘
       │
       │ 16. Convert User entity → Database model
       │     prisma.user.create({ data: {...} })
       │
       ▼
┌─────────────────────┐
│   PostgreSQL DB      │
│   (Database)         │
└──────┬───────────────┘
       │
       │ 17. INSERT INTO users ...
       │
       │ 18. Return created user
       │
       ▼
       │ (Back up the chain)
       │
       │ 19. Cache user data
       │     await cacheService.set('user:123', {...}, 3600)
       │
       ▼
┌─────────────────────┐
│      Redis          │
│   (Cache)           │
└──────┬──────────────┘
       │
       │ 20. Return HTTP Response
       │     { success: true, data: { id, email, name } }
       │
       ▼
       │ (Back to Frontend)
       │
       │ 21. Response Interceptor: Handle response
       │
       │ 22. Store tokens in localStorage
       │     offlineStorage.setItem('accessToken', token)
       │
       │ 23. Update store
       │     set({ user: response.data, isAuthenticated: true })
       │
       │ 24. Component re-renders with new state
       │
       │ 25. Redirect to dashboard
       │
       ▼
┌─────────────────────┐
│  DashboardPage.tsx  │
│  (Component)        │
└─────────────────────┘
```

---

## 🏗️ Architecture Layers

### Backend Layers

```
┌─────────────────────────────────────────┐
│      PRESENTATION LAYER                 │
│  (What users see - HTTP)                │
├─────────────────────────────────────────┤
│  • Routes (auth.routes.ts)              │
│  • Controllers (AuthController.ts)      │
│  • Middleware (auth.middleware.ts)       │
└───────────────┬─────────────────────────┘
                │
                │ Depends on
                ▼
┌─────────────────────────────────────────┐
│      APPLICATION LAYER                  │
│  (Business Logic Orchestration)         │
├─────────────────────────────────────────┤
│  • Use Cases (CreateUserUseCase.ts)     │
│  • DTOs (CreateUserDTO.ts)             │
│  • Commands (CreateUserCommand.ts)      │
│  • Queries (GetUserQuery.ts)            │
└───────────────┬─────────────────────────┘
                │
                │ Depends on
                ▼
┌─────────────────────────────────────────┐
│      DOMAIN LAYER                       │
│  (Pure Business Logic)                  │
├─────────────────────────────────────────┤
│  • Entities (User.ts, Post.ts)          │
│  • Repository Interfaces (IUserRepository)│
│  • Business Rules                        │
└───────────────┬─────────────────────────┘
                │
                │ Implemented by
                ▼
┌─────────────────────────────────────────┐
│      INFRASTRUCTURE LAYER               │
│  (External Services)                    │
├─────────────────────────────────────────┤
│  • Repositories (PostgreSQLUserRepo)    │
│  • Cache (RedisCacheService)            │
│  • Database Strategies                  │
│  • DI Container                         │
└─────────────────────────────────────────┘
```

**Key Point**: Dependencies flow DOWN (Presentation → Application → Domain)
Domain has NO dependencies!

---

## 🔐 Authentication Flow

### Login Flow

```
User enters credentials
    ↓
LoginPage → authStore.login()
    ↓
authService.login() → apiClient.post('/api/auth/login')
    ↓
Backend: AuthController.login()
    ↓
LoginUseCase.execute()
    ↓
userRepository.findByEmail() → Check password
    ↓
Generate JWT tokens (access + refresh)
    ↓
Store refresh token in Redis
    ↓
Return tokens to frontend
    ↓
Frontend: Store tokens in localStorage
    ↓
Update authStore: { user, isAuthenticated: true }
    ↓
Redirect to dashboard
```

### Token Refresh Flow

```
API Request with expired access token
    ↓
Backend returns 401 Unauthorized
    ↓
API Client interceptor catches 401
    ↓
Call refreshTokenUseCase.execute(refreshToken)
    ↓
Verify refresh token (JWT + Redis check)
    ↓
Generate new access token
    ↓
Return new tokens
    ↓
Retry original request with new token
    ↓
Request succeeds
```

---

## 💾 Data Flow

### Create Post Flow

```
User creates post
    ↓
DashboardPage → postStore.createPost()
    ↓
postService.create() → apiClient.post('/api/posts')
    ↓
Request includes: Authorization: Bearer <token>
    ↓
Backend: authMiddleware verifies token
    ↓
PostController.create()
    ↓
Validate DTO (CreatePostDTO)
    ↓
CreatePostUseCase.execute(command)
    ↓
Check author exists (userRepository.findById)
    ↓
Create Post entity
    ↓
postRepository.create(post)
    ↓
PostgreSQL: INSERT INTO posts ...
    ↓
Invalidate cache: cacheService.delete('posts:userId')
    ↓
Return created post
    ↓
Frontend: Add to postStore.posts array
    ↓
Component re-renders with new post
```

### Read Posts Flow (with Caching)

```
User visits dashboard
    ↓
DashboardPage → postStore.fetchPosts()
    ↓
postService.getAll()
    ↓
Check localStorage cache first
    │
    ├─ Cache hit (< 5 min old)?
    │  └─ Return cached data
    │
    └─ Cache miss or expired?
       └─ apiClient.get('/api/posts')
          ↓
          Backend: PostController.getAll()
          ↓
          Check Redis cache
          │
          ├─ Cache hit?
          │  └─ Return cached data
          │
          └─ Cache miss?
             └─ GetAllPostsUseCase.execute()
                ↓
                postRepository.findAll()
                ↓
                PostgreSQL: SELECT * FROM posts
                ↓
                Cache in Redis (5 min TTL)
                ↓
                Return posts
                ↓
          Frontend: Cache in localStorage
          ↓
          Update postStore.posts
          ↓
          Component renders posts
```

---

## 🔄 State Management Flow

### Zustand Store Update

```
Component calls action
    ↓
Store action executes
    ↓
Call service method
    ↓
Service calls API
    ↓
API returns response
    ↓
Store updates state: set({ ... })
    ↓
All components using store re-render
    ↓
UI updates automatically
```

**Example:**
```typescript
// Component
const { posts, fetchPosts } = usePostStore();

useEffect(() => {
  fetchPosts(); // Triggers update
}, []);

// Store automatically updates
// Component automatically re-renders
// No manual state management needed!
```

---

## 🎯 Dependency Injection Flow

### How Dependencies Are Wired

```
index.ts (Entry Point)
    ↓
Create DIContainer
    ↓
container.initialize()
    │
    ├─ Initialize Database Strategy
    │  └─ PostgreSQLStrategy or MongoDBStrategy
    │
    ├─ Initialize Repositories
    │  ├─ PostgreSQLUserRepository(strategy)
    │  └─ PostgreSQLPostRepository(strategy)
    │
    └─ Initialize Cache
       └─ RedisCacheService()
    ↓
container.getAuthController()
    │
    ├─ getCreateUserUseCase()
    │  └─ new CreateUserUseCase(userRepository)
    │
    ├─ getLoginUseCase()
    │  └─ new LoginUseCase(userRepository, ...)
    │
    └─ new AuthController(useCases, cacheService)
    ↓
createAuthRoutes(authController)
    ↓
app.use('/api/auth', routes)
    ↓
Server ready!
```

**Key Point**: All dependencies created in ONE place (DI Container)

---

## 🚨 Error Handling Flow

### Backend Error Flow

```
Error occurs in Use Case
    ↓
Return Result<Data, Error> with success: false
    ↓
Controller checks result.success
    ↓
Throw AppError with status code
    ↓
Error middleware catches AppError
    ↓
Return JSON: { success: false, error: message }
    ↓
HTTP Status Code: 400, 401, 500, etc.
```

### Frontend Error Flow

```
API call fails
    ↓
Retry logic attempts retry (if retryable)
    ↓
Still fails after retries
    ↓
Service returns: { success: false, error: message }
    ↓
Store updates: set({ error: message })
    ↓
Component displays error message
    ↓
User sees friendly error UI
```

### React Error Boundary

```
Component throws error
    ↓
Error Boundary catches it
    ↓
getDerivedStateFromError() sets hasError: true
    ↓
Render error UI instead of crashing
    ↓
User sees error message with "Try Again" button
```

---

## 📊 Database Strategy Switching

### How Strategy Pattern Works

```
.env: DB_STRATEGY=postgresql
    ↓
DIContainer reads config
    ↓
if (dbStrategy === 'postgresql')
    strategy = new PostgreSQLStrategy()
else
    strategy = new MongoDBStrategy()
    ↓
Both implement DatabaseStrategy interface
    ↓
Repositories use strategy.getClient() or strategy.getDb()
    ↓
Business logic doesn't change!
    ↓
Switch databases by changing .env
```

**Key Point**: Zero code changes needed to switch databases!

---

## 🎓 Learning Path Visualization

### Start Here → Build Up

```
Step 1: Domain (Foundation)
    User.ts
    IUserRepository.ts
    ↓
Step 2: Application (Business Logic)
    CreateUserDTO.ts
    CreateUserUseCase.ts
    ↓
Step 3: Infrastructure (Data Access)
    PostgreSQLUserRepository.ts
    ↓
Step 4: Presentation (API)
    AuthController.ts
    auth.routes.ts
    ↓
Step 5: Wire Everything
    container.ts
    index.ts
```

**Build layer by layer, test as you go!**

---

These diagrams show how data and control flow through the system. Use them to understand the architecture and trace issues!

