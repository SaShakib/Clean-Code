import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { CreatePostUseCase } from '@application/use-cases/CreatePostUseCase';
import { GetAllPostsUseCase } from '@application/use-cases/GetAllPostsUseCase';
import { CreatePostCommand } from '@application/commands/CreatePostCommand';
import { GetAllPostsQuery } from '@application/queries/GetAllPostsQuery';
import { CreatePostDTOSchema } from '@application/dtos';
import { AppError } from '../middleware/error.middleware';
import { ICacheService } from '@shared/types';

export class PostController {
  constructor(
    private createPostUseCase: CreatePostUseCase,
    private getAllPostsUseCase: GetAllPostsUseCase,
    private cacheService: ICacheService
  ) {}

  create = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.userId) {
        throw new AppError(401, 'Unauthorized');
      }

      const validatedData = CreatePostDTOSchema.parse(req.body);
      const command = new CreatePostCommand(validatedData, req.userId);

      const result = await this.createPostUseCase.execute(command);

      if (!result.success) {
        throw new AppError(400, result.error?.message || 'Failed to create post');
      }

      // Invalidate cache
      await this.cacheService.delete(`posts:${req.userId}`);

      res.status(201).json({
        success: true,
        data: result.data,
      });
    } catch (error) {
      if (error instanceof Error && error.name === 'ZodError') {
        return next(new AppError(400, 'Validation error: ' + error.message));
      }
      next(error);
    }
  };

  getAll = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const authorId = req.query.authorId as string | undefined;
      const cacheKey = authorId ? `posts:${authorId}` : 'posts:all';

      // Try cache first
      const cached = await this.cacheService.get<any[]>(cacheKey);
      if (cached) {
        return res.json({
          success: true,
          data: cached,
          cached: true,
        });
      }

      const query = new GetAllPostsQuery(authorId);
      const result = await this.getAllPostsUseCase.execute(query);

      if (!result.success) {
        throw new AppError(500, result.error?.message || 'Failed to get posts');
      }

      // Cache result
      await this.cacheService.set(cacheKey, result.data, 300); // 5 minutes

      res.json({
        success: true,
        data: result.data,
      });
    } catch (error) {
      next(error);
    }
  };
}

