import { Post } from '@domain/entities/Post';
import { IPostRepository } from '@domain/repositories/IPostRepository';
import { PostgreSQLStrategy } from '../database/strategies/PostgreSQLStrategy';

export class PostgreSQLPostRepository implements IPostRepository {
  constructor(private dbStrategy: PostgreSQLStrategy) {}

  async findById(id: string): Promise<Post | null> {
    const post = await this.dbStrategy.getClient().post.findUnique({
      where: { id },
    });

    if (!post) return null;

    return Post.create(
      post.id,
      post.title,
      post.content,
      post.published,
      post.authorId,
      post.createdAt,
      post.updatedAt
    );
  }

  async findAll(): Promise<Post[]> {
    const posts = await this.dbStrategy.getClient().post.findMany();
    return posts.map(
      (post) =>
        Post.create(
          post.id,
          post.title,
          post.content,
          post.published,
          post.authorId,
          post.createdAt,
          post.updatedAt
        )
    );
  }

  async findByAuthorId(authorId: string): Promise<Post[]> {
    const posts = await this.dbStrategy.getClient().post.findMany({
      where: { authorId },
    });

    return posts.map(
      (post) =>
        Post.create(
          post.id,
          post.title,
          post.content,
          post.published,
          post.authorId,
          post.createdAt,
          post.updatedAt
        )
    );
  }

  async create(post: Post): Promise<Post> {
    const created = await this.dbStrategy.getClient().post.create({
      data: {
        id: post.id,
        title: post.title,
        content: post.content,
        published: post.published,
        authorId: post.authorId,
      },
    });

    return Post.create(
      created.id,
      created.title,
      created.content,
      created.published,
      created.authorId,
      created.createdAt,
      created.updatedAt
    );
  }

  async update(id: string, post: Partial<Post>): Promise<Post | null> {
    const updated = await this.dbStrategy.getClient().post.update({
      where: { id },
      data: {
        ...(post.title && { title: post.title }),
        ...(post.content !== undefined && { content: post.content }),
        ...(post.published !== undefined && { published: post.published }),
      },
    });

    return Post.create(
      updated.id,
      updated.title,
      updated.content,
      updated.published,
      updated.authorId,
      updated.createdAt,
      updated.updatedAt
    );
  }

  async delete(id: string): Promise<boolean> {
    try {
      await this.dbStrategy.getClient().post.delete({
        where: { id },
      });
      return true;
    } catch {
      return false;
    }
  }
}

