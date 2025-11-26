// Controller - Presentation Layer
import { Request, Response, NextFunction } from 'express';
import { CreateUserUseCase } from '@application/use-cases/CreateUserUseCase';
import { LoginUseCase } from '@application/use-cases/LoginUseCase';
import { RefreshTokenUseCase } from '@application/use-cases/RefreshTokenUseCase';
import { CreateUserCommand } from '@application/commands/CreateUserCommand';
import { CreateUserDTOSchema, LoginDTOSchema } from '@application/dtos';
import { AppError } from '../middleware/error.middleware';
import { ICacheService } from '@shared/types';

export class AuthController {
  constructor(
    private createUserUseCase: CreateUserUseCase,
    private loginUseCase: LoginUseCase,
    private refreshTokenUseCase: RefreshTokenUseCase,
    private cacheService: ICacheService
  ) {}

  register = async (req: Request, res: Response, next: NextFunction) => {
    try {
      // DTO Validation
      const validatedData = CreateUserDTOSchema.parse(req.body);
      const command = new CreateUserCommand(validatedData);

      const result = await this.createUserUseCase.execute(command);

      if (!result.success) {
        throw new AppError(400, result.error?.message || 'Failed to create user');
      }

      // Cache user data (optional)
      await this.cacheService.set(`user:${result.data!.id}`, {
        id: result.data!.id,
        email: result.data!.email,
        name: result.data!.name,
      }, 3600);

      res.status(201).json({
        success: true,
        data: {
          id: result.data!.id,
          email: result.data!.email,
          name: result.data!.name,
        },
      });
    } catch (error) {
      if (error instanceof Error && error.name === 'ZodError') {
        return next(new AppError(400, 'Validation error: ' + error.message));
      }
      next(error);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const validatedData = LoginDTOSchema.parse(req.body);
      const result = await this.loginUseCase.execute(validatedData);

      if (!result.success) {
        throw new AppError(401, result.error?.message || 'Login failed');
      }

      // Cache refresh token
      await this.cacheService.set(
        `refresh_token:${result.data!.user.id}`,
        result.data!.refreshToken,
        7 * 24 * 60 * 60 // 7 days
      );

      res.json({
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

  refreshToken = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { refreshToken } = req.body;
      if (!refreshToken) {
        throw new AppError(400, 'Refresh token is required');
      }

      const result = await this.refreshTokenUseCase.execute(refreshToken);

      if (!result.success) {
        throw new AppError(401, result.error?.message || 'Token refresh failed');
      }

      res.json({
        success: true,
        data: result.data,
      });
    } catch (error) {
      next(error);
    }
  };
}

