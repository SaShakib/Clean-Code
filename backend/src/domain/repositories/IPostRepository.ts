import { Post } from '../entities/Post';

// Repository Interface - Dependency Inversion Principle (SOLID)
export interface IPostRepository {
  findById(id: string): Promise<Post | null>;
  findAll(): Promise<Post[]>;
  findByAuthorId(authorId: string): Promise<Post[]>;
  create(post: Post): Promise<Post>;
  update(id: string, post: Partial<Post>): Promise<Post | null>;
  delete(id: string): Promise<boolean>;
}

