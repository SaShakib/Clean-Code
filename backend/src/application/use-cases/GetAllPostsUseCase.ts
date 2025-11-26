import { IPostRepository } from '@domain/repositories/IPostRepository';
import { GetAllPostsQuery } from '../queries/GetAllPostsQuery';
import { Result } from '@shared/types';

export class GetAllPostsUseCase {
  constructor(private postRepository: IPostRepository) {}

  async execute(query: GetAllPostsQuery): Promise<Result<Post[], Error>> {
    try {
      let posts;
      if (query.authorId) {
        posts = await this.postRepository.findByAuthorId(query.authorId);
      } else {
        posts = await this.postRepository.findAll();
      }

      return {
        success: true,
        data: posts,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error : new Error('Failed to get posts'),
      };
    }
  }
}

