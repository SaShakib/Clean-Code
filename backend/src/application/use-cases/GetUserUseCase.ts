import { IUserRepository } from '@domain/repositories/IUserRepository';
import { GetUserQuery } from '../queries/GetUserQuery';
import { Result } from '@shared/types';

export class GetUserUseCase {
  constructor(private userRepository: IUserRepository) {}

  async execute(query: GetUserQuery): Promise<Result<{ id: string; email: string; name: string | null }, Error>> {
    try {
      const user = await this.userRepository.findById(query.userId);
      if (!user) {
        return {
          success: false,
          error: new Error('User not found'),
        };
      }

      return {
        success: true,
        data: {
          id: user.id,
          email: user.email,
          name: user.name,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error : new Error('Failed to get user'),
      };
    }
  }
}

