# Quick Reference Cheat Sheet

## 🚀 Where to Start Coding?

### Backend: Start Here → End Here
```
1. domain/entities/          ← START (no dependencies)
2. domain/repositories/      (interfaces only)
3. application/dtos/          (validation)
4. application/commands/      (CQRS writes)
5. application/queries/       (CQRS reads)
6. application/use-cases/     (business logic)
7. infrastructure/repositories/ (implement interfaces)
8. presentation/controllers/ (HTTP handlers)
9. presentation/routes/      (API endpoints)
10. infrastructure/di/container.ts (wire everything)
11. index.ts                 ← END (start server)
```

### Frontend: Start Here → End Here
```
1. services/api/client.ts    ← START (HTTP foundation)
2. utils/                    (retry, debounce, offline)
3. services/api/*.service.ts (API abstraction)
4. store/*.ts                (state management)
5. components/               (reusable UI)
6. app/**/page.tsx           ← END (user pages)
```

---

## 📁 File Purpose Quick Guide

### Backend Files

| File | Purpose | When to Edit |
|------|---------|--------------|
| `domain/entities/User.ts` | Business object definition | Add properties, business rules |
| `domain/repositories/IUserRepository.ts` | Data access contract | Add new operations |
| `application/dtos/CreateUserDTO.ts` | Input validation | Change validation rules |
| `application/use-cases/CreateUserUseCase.ts` | Business logic | Change business rules |
| `infrastructure/repositories/PostgreSQLUserRepository.ts` | Database operations | Optimize queries |
| `presentation/controllers/AuthController.ts` | HTTP handling | Change API responses |
| `presentation/routes/auth.routes.ts` | API endpoints | Add/remove routes |
| `infrastructure/di/container.ts` | Dependency wiring | Add new dependencies |

### Frontend Files

| File | Purpose | When to Edit |
|------|---------|--------------|
| `services/api/client.ts` | HTTP client | Change timeout, retry logic |
| `services/api/auth.service.ts` | Auth API calls | Add auth operations |
| `store/authStore.ts` | Auth state | Change state structure |
| `components/ErrorBoundary.tsx` | Error handling | Change error UI |
| `app/login/page.tsx` | Login page | Change UI, add fields |

---

## 🔄 Request Flow (Backend)

```
HTTP Request
    ↓
Middleware (auth, rate limit)
    ↓
Route
    ↓
Controller (validates DTO)
    ↓
Use Case (business logic)
    ↓
Repository (data access)
    ↓
Database
    ↓
Cache (store result)
    ↓
HTTP Response
```

## 🔄 Request Flow (Frontend)

```
User Action (click button)
    ↓
Component (calls store action)
    ↓
Store (calls service)
    ↓
Service (calls API client)
    ↓
API Client (HTTP request with retry)
    ↓
Backend API
    ↓
Response → Store → Component (re-render)
```

---

## 🎯 Common Tasks

### Add New Backend Feature

```typescript
// 1. Domain Entity
// domain/entities/Comment.ts
export class Comment { ... }

// 2. Repository Interface
// domain/repositories/ICommentRepository.ts
export interface ICommentRepository { ... }

// 3. DTO
// application/dtos/CreateCommentDTO.ts
export const CreateCommentDTOSchema = z.object({ ... });

// 4. Command
// application/commands/CreateCommentCommand.ts
export class CreateCommentCommand { ... }

// 5. Use Case
// application/use-cases/CreateCommentUseCase.ts
export class CreateCommentUseCase {
  constructor(private commentRepo: ICommentRepository) {}
  async execute(command: CreateCommentCommand) { ... }
}

// 6. Repository Implementation
// infrastructure/repositories/PostgreSQLCommentRepository.ts
export class PostgreSQLCommentRepository implements ICommentRepository { ... }

// 7. Controller
// presentation/controllers/CommentController.ts
export class CommentController {
  constructor(private createCommentUseCase: CreateCommentUseCase) {}
  create = async (req, res, next) => { ... }
}

// 8. Routes
// presentation/routes/comment.routes.ts
export const createCommentRoutes = (controller) => {
  router.post('/', controller.create);
  return router;
};

// 9. Wire in DI Container
// infrastructure/di/container.ts
getCommentController() {
  return new CommentController(this.getCreateCommentUseCase());
}

// 10. Add to index.ts
app.use('/api/comments', createCommentRoutes(container.getCommentController()));
```

### Add New Frontend Feature

```typescript
// 1. Service Method
// services/api/comment.service.ts
async create(postId: string, content: string) {
  return apiClient.post('/api/comments', { postId, content });
}

// 2. Store Action
// store/commentStore.ts
createComment: async (postId, content) => {
  const response = await commentService.create(postId, content);
  if (response.success) {
    set({ comments: [...state.comments, response.data] });
  }
}

// 3. Component
// components/CommentForm.tsx
const { createComment } = useCommentStore();
const handleSubmit = () => {
  createComment(postId, content);
};

// 4. Use in Page
// app/posts/[id]/page.tsx
<CommentForm postId={id} />
```

---

## 🐛 Debugging Guide

### Backend Issues

| Problem | Check |
|--------|-------|
| 401 Unauthorized | Auth middleware, JWT secret |
| 400 Bad Request | DTO validation, request body |
| 500 Server Error | Use case logic, repository queries |
| Database errors | Connection string, migrations |
| Cache not working | Redis connection, cache keys |

### Frontend Issues

| Problem | Check |
|--------|-------|
| API calls failing | API URL, CORS, network |
| State not updating | Store actions, component re-render |
| Token expired | Refresh token logic, storage |
| Offline not working | localStorage, service worker |

---

## 📝 Code Patterns

### Backend Pattern: Use Case

```typescript
export class CreateXUseCase {
  constructor(private repository: IXRepository) {}
  
  async execute(command: CreateXCommand): Promise<Result<X, Error>> {
    // 1. Validate
    // 2. Check business rules
    // 3. Create entity
    // 4. Save via repository
    // 5. Return result
  }
}
```

### Frontend Pattern: Service

```typescript
export class XService {
  async create(data: CreateXDTO): Promise<ApiResponse<X>> {
    try {
      const response = await apiClient.post('/api/x', data);
      // Handle response
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}
```

### Frontend Pattern: Store

```typescript
export const useXStore = create<XState>((set) => ({
  items: [],
  isLoading: false,
  
  create: async (data) => {
    set({ isLoading: true });
    const response = await xService.create(data);
    if (response.success) {
      set({ items: [...state.items, response.data], isLoading: false });
    }
  },
}));
```

---

## 🎓 SOLID Principles Cheat Sheet

| Principle | Example | Why |
|-----------|---------|-----|
| **S**ingle Responsibility | `CreateUserUseCase` only creates users | Easy to test, change |
| **O**pen/Closed | Strategy pattern for databases | Extend without modifying |
| **L**iskov Substitution | `PostgreSQLUserRepository` ↔ `MongoDBUserRepository` | Interchangeable |
| **I**nterface Segregation | `IUserRepository` (not one big interface) | Only depend on what you need |
| **D**ependency Inversion | Use cases depend on `IUserRepository` (interface) | Flexible, testable |

---

## 🔑 Key Concepts

### Repository Pattern
- **What**: Abstracts data access
- **Why**: Switch databases easily, testable
- **How**: Interface in domain, implementation in infrastructure

### CQRS
- **What**: Separate reads (queries) from writes (commands)
- **Why**: Optimize independently, scale separately
- **How**: Commands for writes, Queries for reads

### Dependency Injection
- **What**: Dependencies provided, not created
- **Why**: Testable, flexible, loose coupling
- **How**: DI Container manages dependencies

### Strategy Pattern
- **What**: Different algorithms for same task
- **Why**: Switch implementations easily
- **How**: Interface + multiple implementations

---

## 💡 Pro Tips

1. **Start with domain** - It has no dependencies
2. **Test interfaces** - Mock repositories in use cases
3. **One responsibility** - Each class does one thing
4. **Depend on abstractions** - Use interfaces, not implementations
5. **Layer by layer** - Build foundation first
6. **Small changes** - Add one feature at a time
7. **Read error messages** - They tell you what's wrong
8. **Trace the flow** - Follow a request from start to end

---

## 🚨 Common Mistakes

❌ **Calling API directly from component**
✅ Use service → store → component

❌ **Business logic in controller**
✅ Put in use case

❌ **Database code in use case**
✅ Put in repository

❌ **Creating dependencies in classes**
✅ Inject via constructor

❌ **One big interface**
✅ Multiple focused interfaces

---

## 📚 File Reading Order (Learning)

1. `domain/entities/User.ts` - Understand business objects
2. `domain/repositories/IUserRepository.ts` - Understand contracts
3. `application/use-cases/CreateUserUseCase.ts` - Understand business logic
4. `infrastructure/repositories/PostgreSQLUserRepository.ts` - Understand data access
5. `presentation/controllers/AuthController.ts` - Understand HTTP handling
6. `infrastructure/di/container.ts` - Understand dependency wiring
7. `index.ts` - Understand application bootstrap

Then do the same for frontend!

---

## 🎯 Quick Commands

```bash
# Backend
cd backend
npm run dev              # Start dev server
npm run prisma:generate  # Generate Prisma client
npm run prisma:migrate   # Run migrations

# Frontend
cd frontend
npm run dev              # Start dev server
npm run build            # Build for production
```

---

**Remember**: Architecture is about making code **easy to change**!

