// Use Case - Single Responsibility Principle (SOLID)
import { IUserRepository } from '@domain/repositories/IUserRepository';
import { User } from '@domain/entities/User';
import { CreateUserCommand } from '../commands/CreateUserCommand';
import { Result } from '@shared/types';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';

export class CreateUserUseCase {
  constructor(private userRepository: IUserRepository) {}

  async execute(command: CreateUserCommand): Promise<Result<User, Error>> {
    try {
      // Check if user already exists
      const existingUser = await this.userRepository.findByEmail(command.data.email);
      if (existingUser) {
        return {
          success: false,
          error: new Error('User with this email already exists'),
        };
      }

      // Validate email
      if (!User.validateEmail(command.data.email)) {
        return {
          success: false,
          error: new Error('Invalid email format'),
        };
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(command.data.password, 10);

      // Create user entity
      const user = User.create(
        randomUUID(),
        command.data.email,
        command.data.name || null,
        hashedPassword
      );

      // Save to repository
      const createdUser = await this.userRepository.create(user);

      return {
        success: true,
        data: createdUser,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error : new Error('Failed to create user'),
      };
    }
  }
}

