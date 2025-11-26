// Dependency Injection Container - Inversion of Control (SOLID)
import { DatabaseContext } from '../database/DatabaseContext';
import { PostgreSQLUserRepository } from '../repositories/PostgreSQLUserRepository';
import { MongoDBUserRepository } from '../repositories/MongoDBUserRepository';
import { PostgreSQLPostRepository } from '../repositories/PostgreSQLPostRepository';
import { MongoDBPostRepository } from '../repositories/MongoDBPostRepository';
import { RedisCacheService } from '../cache/RedisCacheService';
import { IUserRepository } from '@domain/repositories/IUserRepository';
import { IPostRepository } from '@domain/repositories/IPostRepository';
import { CreateUserUseCase } from '@application/use-cases/CreateUserUseCase';
import { LoginUseCase } from '@application/use-cases/LoginUseCase';
import { RefreshTokenUseCase } from '@application/use-cases/RefreshTokenUseCase';
import { GetUserUseCase } from '@application/use-cases/GetUserUseCase';
import { CreatePostUseCase } from '@application/use-cases/CreatePostUseCase';
import { GetAllPostsUseCase } from '@application/use-cases/GetAllPostsUseCase';
import { AuthController } from '@presentation/controllers/AuthController';
import { PostController } from '@presentation/controllers/PostController';

export class DIContainer {
  private databaseContext: DatabaseContext;
  private cacheService: RedisCacheService;
  private userRepository: IUserRepository;
  private postRepository: IPostRepository;

  constructor(
    private dbStrategy: 'postgresql' | 'mongodb',
    private mongoUri?: string,
    private mongoDbName?: string,
    private redisHost: string = 'localhost',
    private redisPort: number = 6379,
    private redisPassword?: string
  ) {}

  async initialize() {
    // Initialize database
    this.databaseContext = new DatabaseContext(
      this.dbStrategy,
      this.mongoUri,
      this.mongoDbName
    );
    await this.databaseContext.connect();

    // Initialize cache
    this.cacheService = new RedisCacheService(
      this.redisHost,
      this.redisPort,
      this.redisPassword
    );
    await this.cacheService.connect();

    // Initialize repositories based on strategy
    const strategy = this.databaseContext.getStrategy();
    if (this.dbStrategy === 'postgresql') {
      const pgStrategy = strategy as any;
      this.userRepository = new PostgreSQLUserRepository(pgStrategy);
      this.postRepository = new PostgreSQLPostRepository(pgStrategy);
    } else {
      const mongoStrategy = strategy as any;
      this.userRepository = new MongoDBUserRepository(mongoStrategy);
      this.postRepository = new MongoDBPostRepository(mongoStrategy);
    }
  }

  getCacheService() {
    return this.cacheService;
  }

  getUserRepository() {
    return this.userRepository;
  }

  getPostRepository() {
    return this.postRepository;
  }

  // Use Cases
  getCreateUserUseCase() {
    return new CreateUserUseCase(this.userRepository);
  }

  getLoginUseCase(jwtSecret: string, jwtRefreshSecret: string, jwtExpiresIn: string, jwtRefreshExpiresIn: string) {
    return new LoginUseCase(
      this.userRepository,
      jwtSecret,
      jwtRefreshSecret,
      jwtExpiresIn,
      jwtRefreshExpiresIn
    );
  }

  getRefreshTokenUseCase(jwtSecret: string, jwtRefreshSecret: string, jwtExpiresIn: string, jwtRefreshExpiresIn: string) {
    return new RefreshTokenUseCase(
      this.cacheService,
      jwtSecret,
      jwtRefreshSecret,
      jwtExpiresIn,
      jwtRefreshExpiresIn
    );
  }

  getGetUserUseCase() {
    return new GetUserUseCase(this.userRepository);
  }

  getCreatePostUseCase() {
    return new CreatePostUseCase(this.postRepository, this.userRepository);
  }

  getAllPostsUseCase() {
    return new GetAllPostsUseCase(this.postRepository);
  }

  // Controllers
  getAuthController(jwtSecret: string, jwtRefreshSecret: string, jwtExpiresIn: string, jwtRefreshExpiresIn: string) {
    return new AuthController(
      this.getCreateUserUseCase(),
      this.getLoginUseCase(jwtSecret, jwtRefreshSecret, jwtExpiresIn, jwtRefreshExpiresIn),
      this.getRefreshTokenUseCase(jwtSecret, jwtRefreshSecret, jwtExpiresIn, jwtRefreshExpiresIn),
      this.cacheService
    );
  }

  getPostController() {
    return new PostController(
      this.getCreatePostUseCase(),
      this.getAllPostsUseCase(),
      this.cacheService
    );
  }

  async shutdown() {
    await this.cacheService.disconnect();
    await this.databaseContext.disconnect();
  }
}

