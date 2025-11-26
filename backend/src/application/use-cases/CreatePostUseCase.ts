import { IPostRepository } from '@domain/repositories/IPostRepository';
import { IUserRepository } from '@domain/repositories/IUserRepository';
import { Post } from '@domain/entities/Post';
import { CreatePostCommand } from '../commands/CreatePostCommand';
import { Result } from '@shared/types';
import { randomUUID } from 'crypto';

export class CreatePostUseCase {
  constructor(
    private postRepository: IPostRepository,
    private userRepository: IUserRepository
  ) {}

  async execute(command: CreatePostCommand): Promise<Result<Post, Error>> {
    try {
      // Verify author exists
      const author = await this.userRepository.findById(command.authorId);
      if (!author) {
        return {
          success: false,
          error: new Error('Author not found'),
        };
      }

      // Create post entity
      const post = Post.create(
        randomUUID(),
        command.data.title,
        command.data.content || null,
        command.data.published,
        command.authorId
      );

      // Save to repository
      const createdPost = await this.postRepository.create(post);

      return {
        success: true,
        data: createdPost,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error : new Error('Failed to create post'),
      };
    }
  }
}

