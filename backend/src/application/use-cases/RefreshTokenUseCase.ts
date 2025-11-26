import jwt from 'jsonwebtoken';
import { ICacheService } from '@shared/types';

export interface RefreshTokenResult {
  accessToken: string;
  refreshToken: string;
}

export class RefreshTokenUseCase {
  constructor(
    private cacheService: ICacheService,
    private jwtSecret: string,
    private jwtRefreshSecret: string,
    private jwtExpiresIn: string,
    private jwtRefreshExpiresIn: string
  ) {}

  async execute(refreshToken: string): Promise<{ success: boolean; data?: RefreshTokenResult; error?: Error }> {
    try {
      // Verify refresh token
      const decoded = jwt.verify(refreshToken, this.jwtRefreshSecret) as { userId: string; email: string };

      // Check if refresh token exists in cache
      const cachedToken = await this.cacheService.get<string>(`refresh_token:${decoded.userId}`);
      if (!cachedToken || cachedToken !== refreshToken) {
        return {
          success: false,
          error: new Error('Invalid refresh token'),
        };
      }

      // Generate new tokens
      const accessToken = jwt.sign(
        { userId: decoded.userId, email: decoded.email },
        this.jwtSecret,
        { expiresIn: this.jwtExpiresIn }
      );

      const newRefreshToken = jwt.sign(
        { userId: decoded.userId, email: decoded.email },
        this.jwtRefreshSecret,
        { expiresIn: this.jwtRefreshExpiresIn }
      );

      // Update cache
      await this.cacheService.set(
        `refresh_token:${decoded.userId}`,
        newRefreshToken,
        7 * 24 * 60 * 60 // 7 days
      );

      return {
        success: true,
        data: {
          accessToken,
          refreshToken: newRefreshToken,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error : new Error('Token refresh failed'),
      };
    }
  }
}

