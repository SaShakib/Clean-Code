import { IUserRepository } from '@domain/repositories/IUserRepository';
import { LoginDTO } from '../dtos/LoginDTO';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export interface LoginResult {
  user: {
    id: string;
    email: string;
    name: string | null;
  };
  accessToken: string;
  refreshToken: string;
}

export class LoginUseCase {
  constructor(
    private userRepository: IUserRepository,
    private jwtSecret: string,
    private jwtRefreshSecret: string,
    private jwtExpiresIn: string,
    private jwtRefreshExpiresIn: string
  ) {}

  async execute(loginData: LoginDTO): Promise<{ success: boolean; data?: LoginResult; error?: Error }> {
    try {
      const user = await this.userRepository.findByEmail(loginData.email);
      if (!user) {
        return {
          success: false,
          error: new Error('Invalid credentials'),
        };
      }

      const isPasswordValid = await bcrypt.compare(loginData.password, user.password);
      if (!isPasswordValid) {
        return {
          success: false,
          error: new Error('Invalid credentials'),
        };
      }

      const accessToken = jwt.sign(
        { userId: user.id, email: user.email },
        this.jwtSecret,
        { expiresIn: this.jwtExpiresIn }
      );

      const refreshToken = jwt.sign(
        { userId: user.id, email: user.email },
        this.jwtRefreshSecret,
        { expiresIn: this.jwtRefreshExpiresIn }
      );

      return {
        success: true,
        data: {
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
          },
          accessToken,
          refreshToken,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error : new Error('Login failed'),
      };
    }
  }
}

