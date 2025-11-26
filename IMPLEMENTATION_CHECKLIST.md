# Implementation Checklist

Use this checklist when building new features. Follow the order!

## ✅ Backend Feature Checklist

### Phase 1: Domain Layer (Foundation)

- [ ] **Create Entity** (`domain/entities/FeatureName.ts`)
  - [ ] Define properties (all readonly)
  - [ ] Add private constructor
  - [ ] Add static `create()` factory method
  - [ ] Add business logic methods
  - [ ] Add validation methods (if needed)

- [ ] **Create Repository Interface** (`domain/repositories/IFeatureNameRepository.ts`)
  - [ ] Define `findById(id: string): Promise<FeatureName | null>`
  - [ ] Define `findAll(): Promise<FeatureName[]>`
  - [ ] Define `create(entity: FeatureName): Promise<FeatureName>`
  - [ ] Define `update(id: string, entity: Partial<FeatureName>): Promise<FeatureName | null>`
  - [ ] Define `delete(id: string): Promise<boolean>`
  - [ ] Add custom methods if needed (e.g., `findByUserId`)

### Phase 2: Application Layer (Business Logic)

- [ ] **Create DTO** (`application/dtos/CreateFeatureNameDTO.ts`)
  - [ ] Import `z` from zod
  - [ ] Create schema with validation rules
  - [ ] Export type: `export type CreateFeatureNameDTO = z.infer<typeof Schema>`

- [ ] **Create Command** (`application/commands/CreateFeatureNameCommand.ts`)
  - [ ] Add `readonly data: CreateFeatureNameDTO` property
  - [ ] Add constructor

- [ ] **Create Query** (`application/queries/GetFeatureNameQuery.ts`)
  - [ ] Add query parameters (e.g., `readonly id: string`)
  - [ ] Add constructor

- [ ] **Create Use Case** (`application/use-cases/CreateFeatureNameUseCase.ts`)
  - [ ] Inject repository via constructor: `constructor(private repo: IFeatureNameRepository)`
  - [ ] Implement `execute(command: CreateFeatureNameCommand): Promise<Result<FeatureName, Error>>`
  - [ ] Add validation logic
  - [ ] Add business rules
  - [ ] Create entity
  - [ ] Call repository
  - [ ] Return Result type

### Phase 3: Infrastructure Layer (Data Access)

- [ ] **Create Repository Implementation** (`infrastructure/repositories/PostgreSQLFeatureNameRepository.ts`)
  - [ ] Implement `IFeatureNameRepository` interface
  - [ ] Inject database strategy in constructor
  - [ ] Implement all interface methods
  - [ ] Convert database models ↔ domain entities
  - [ ] Handle errors

- [ ] **Create MongoDB Repository** (if using MongoDB strategy)
  - [ ] `infrastructure/repositories/MongoDBFeatureNameRepository.ts`
  - [ ] Same interface, different implementation

### Phase 4: Presentation Layer (API)

- [ ] **Create Controller** (`presentation/controllers/FeatureNameController.ts`)
  - [ ] Inject use cases via constructor
  - [ ] Create handler methods (e.g., `create`, `getAll`)
  - [ ] Validate DTO: `CreateFeatureNameDTOSchema.parse(req.body)`
  - [ ] Create command/query
  - [ ] Execute use case
  - [ ] Handle Result type
  - [ ] Return HTTP response
  - [ ] Handle errors with `next(error)`

- [ ] **Create Routes** (`presentation/routes/featureName.routes.ts`)
  - [ ] Import Router from express
  - [ ] Create route factory function
  - [ ] Define routes (GET, POST, PUT, DELETE)
  - [ ] Apply middleware (auth, rate limiting)
  - [ ] Return router

### Phase 5: Wiring

- [ ] **Update DI Container** (`infrastructure/di/container.ts`)
  - [ ] Add repository property
  - [ ] Initialize repository in `initialize()` method
  - [ ] Add use case factory method: `getCreateFeatureNameUseCase()`
  - [ ] Add controller factory method: `getFeatureNameController()`

- [ ] **Update Entry Point** (`index.ts`)
  - [ ] Get controller from container
  - [ ] Create routes: `createFeatureNameRoutes(controller)`
  - [ ] Register routes: `app.use('/api/feature-name', routes)`

### Phase 6: Testing

- [ ] Test entity creation
- [ ] Test use case logic
- [ ] Test repository queries
- [ ] Test API endpoints (use Postman/curl)
- [ ] Test error cases
- [ ] Test validation

---

## ✅ Frontend Feature Checklist

### Phase 1: Service Layer

- [ ] **Create Service** (`services/api/featureName.service.ts`)
  - [ ] Import `apiClient` and types
  - [ ] Create class: `export class FeatureNameService`
  - [ ] Add methods: `async getAll(): Promise<ApiResponse<FeatureName[]>>`
  - [ ] Add methods: `async create(data): Promise<ApiResponse<FeatureName>>`
  - [ ] Call `apiClient.get/post/put/delete()`
  - [ ] Handle errors
  - [ ] Return `ApiResponse` type
  - [ ] Export instance: `export const featureNameService = new FeatureNameService()`

### Phase 2: State Management

- [ ] **Create Store** (`store/featureNameStore.ts`)
  - [ ] Import `create` from zustand
  - [ ] Import service
  - [ ] Define state interface
  - [ ] Create store: `export const useFeatureNameStore = create<State>((set) => ({...}))`
  - [ ] Add state properties: `items: [], isLoading: false, error: null`
  - [ ] Add actions: `fetchAll: async () => { ... }`
  - [ ] Update state: `set({ isLoading: true })`
  - [ ] Call service method
  - [ ] Update state with result: `set({ items: response.data, isLoading: false })`
  - [ ] Handle errors: `set({ error: response.error })`

### Phase 3: Components

- [ ] **Create Component** (`components/FeatureNameList.tsx`)
  - [ ] Import store: `import { useFeatureNameStore } from '@/store/featureNameStore'`
  - [ ] Get state and actions: `const { items, isLoading, fetchAll } = useFeatureNameStore()`
  - [ ] Use `useEffect` to fetch on mount: `useEffect(() => { fetchAll() }, [])`
  - [ ] Render loading state: `if (isLoading) return <Skeleton />`
  - [ ] Render error state: `if (error) return <Error message={error} />`
  - [ ] Render data: `items.map(item => <Item key={item.id} {...item} />)`

### Phase 4: Pages

- [ ] **Create Page** (`app/feature-name/page.tsx`)
  - [ ] Import component
  - [ ] Add 'use client' directive if using hooks
  - [ ] Use component: `<FeatureNameList />`
  - [ ] Add navigation if needed

### Phase 5: Testing

- [ ] Test service methods
- [ ] Test store actions
- [ ] Test component rendering
- [ ] Test error handling
- [ ] Test loading states

---

## 🎯 Quick Feature Addition Template

### Adding "Comments" Feature Example

#### Backend:

```typescript
// 1. domain/entities/Comment.ts
export class Comment {
  private constructor(
    public readonly id: string,
    public readonly content: string,
    public readonly postId: string,
    public readonly authorId: string,
    public readonly createdAt: Date
  ) {}
  static create(...) { ... }
}

// 2. domain/repositories/ICommentRepository.ts
export interface ICommentRepository {
  findById(id: string): Promise<Comment | null>;
  findByPostId(postId: string): Promise<Comment[]>;
  create(comment: Comment): Promise<Comment>;
}

// 3. application/dtos/CreateCommentDTO.ts
export const CreateCommentDTOSchema = z.object({
  content: z.string().min(1),
  postId: z.string().uuid(),
});

// 4. application/commands/CreateCommentCommand.ts
export class CreateCommentCommand {
  constructor(
    public readonly data: CreateCommentDTO,
    public readonly authorId: string
  ) {}
}

// 5. application/use-cases/CreateCommentUseCase.ts
export class CreateCommentUseCase {
  constructor(private commentRepo: ICommentRepository) {}
  async execute(command: CreateCommentCommand) { ... }
}

// 6. infrastructure/repositories/PostgreSQLCommentRepository.ts
export class PostgreSQLCommentRepository implements ICommentRepository { ... }

// 7. presentation/controllers/CommentController.ts
export class CommentController {
  constructor(private createCommentUseCase: CreateCommentUseCase) {}
  create = async (req, res, next) => { ... }
}

// 8. presentation/routes/comment.routes.ts
export const createCommentRoutes = (controller) => {
  router.post('/', authMiddleware, controller.create);
  return router;
};

// 9. infrastructure/di/container.ts
getCommentController() {
  return new CommentController(this.getCreateCommentUseCase());
}

// 10. index.ts
app.use('/api/comments', createCommentRoutes(container.getCommentController()));
```

#### Frontend:

```typescript
// 1. services/api/comment.service.ts
export class CommentService {
  async create(postId: string, content: string) {
    return apiClient.post('/api/comments', { postId, content });
  }
  async getByPostId(postId: string) {
    return apiClient.get(`/api/comments?postId=${postId}`);
  }
}

// 2. store/commentStore.ts
export const useCommentStore = create((set) => ({
  comments: [],
  createComment: async (postId, content) => {
    const response = await commentService.create(postId, content);
    if (response.success) {
      set({ comments: [...state.comments, response.data] });
    }
  },
}));

// 3. components/CommentForm.tsx
export function CommentForm({ postId }) {
  const { createComment } = useCommentStore();
  const handleSubmit = () => {
    createComment(postId, content);
  };
  return <form onSubmit={handleSubmit}>...</form>;
}

// 4. app/posts/[id]/page.tsx
<CommentForm postId={id} />
```

---

## 🐛 Debugging Checklist

When something doesn't work:

- [ ] Check error message in console/terminal
- [ ] Verify database connection
- [ ] Verify Redis connection
- [ ] Check environment variables
- [ ] Verify API endpoint URL
- [ ] Check authentication token
- [ ] Verify DTO validation
- [ ] Check repository queries
- [ ] Verify use case logic
- [ ] Check network tab (frontend)
- [ ] Check server logs (backend)
- [ ] Verify dependencies are installed
- [ ] Check TypeScript errors
- [ ] Verify routes are registered

---

## 📝 Code Review Checklist

Before committing:

- [ ] Follows SOLID principles
- [ ] No business logic in controllers
- [ ] No API calls in components
- [ ] Proper error handling
- [ ] TypeScript types are correct
- [ ] DTOs are validated
- [ ] Repository interfaces are used (not implementations)
- [ ] Dependencies are injected (not created)
- [ ] Code is commented (complex logic)
- [ ] No console.logs in production code
- [ ] Environment variables are in .env (not hardcoded)

---

## 🎓 Learning Checklist

To master this architecture:

- [ ] Understand each layer's responsibility
- [ ] Trace a request from HTTP to database and back
- [ ] Understand SOLID principles
- [ ] Understand design patterns used
- [ ] Build a small feature from scratch
- [ ] Switch database strategy
- [ ] Add new middleware
- [ ] Modify use case logic
- [ ] Add caching to a feature
- [ ] Handle errors properly
- [ ] Write tests (when ready)

---

**Remember**: Follow the order, check each box, test as you go!

