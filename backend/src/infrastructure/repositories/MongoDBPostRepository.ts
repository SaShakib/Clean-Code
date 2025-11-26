import { Post } from '@domain/entities/Post';
import { IPostRepository } from '@domain/repositories/IPostRepository';
import { MongoDBStrategy } from '../database/strategies/MongoDBStrategy';
import { ObjectId } from 'mongodb';

export class MongoDBPostRepository implements IPostRepository {
  private collection = 'posts';

  constructor(private dbStrategy: MongoDBStrategy) {}

  async findById(id: string): Promise<Post | null> {
    const db = this.dbStrategy.getDb();
    const post = await db.collection(this.collection).findOne({ _id: new ObjectId(id) });

    if (!post) return null;

    return Post.create(
      post._id.toString(),
      post.title,
      post.content,
      post.published,
      post.authorId,
      post.createdAt,
      post.updatedAt
    );
  }

  async findAll(): Promise<Post[]> {
    const db = this.dbStrategy.getDb();
    const posts = await db.collection(this.collection).find({}).toArray();

    return posts.map(
      (post) =>
        Post.create(
          post._id.toString(),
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
    const db = this.dbStrategy.getDb();
    const posts = await db.collection(this.collection).find({ authorId }).toArray();

    return posts.map(
      (post) =>
        Post.create(
          post._id.toString(),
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
    const db = this.dbStrategy.getDb();
    const doc = {
      _id: new ObjectId(post.id),
      title: post.title,
      content: post.content,
      published: post.published,
      authorId: post.authorId,
      createdAt: post.createdAt,
      updatedAt: post.updatedAt,
    };

    await db.collection(this.collection).insertOne(doc);

    return post;
  }

  async update(id: string, post: Partial<Post>): Promise<Post | null> {
    const db = this.dbStrategy.getDb();
    const updateData: any = {
      updatedAt: new Date(),
    };

    if (post.title) updateData.title = post.title;
    if (post.content !== undefined) updateData.content = post.content;
    if (post.published !== undefined) updateData.published = post.published;

    const result = await db
      .collection(this.collection)
      .findOneAndUpdate(
        { _id: new ObjectId(id) },
        { $set: updateData },
        { returnDocument: 'after' }
      );

    if (!result.value) return null;

    const updated = result.value;
    return Post.create(
      updated._id.toString(),
      updated.title,
      updated.content,
      updated.published,
      updated.authorId,
      updated.createdAt,
      updated.updatedAt
    );
  }

  async delete(id: string): Promise<boolean> {
    const db = this.dbStrategy.getDb();
    const result = await db.collection(this.collection).deleteOne({ _id: new ObjectId(id) });
    return result.deletedCount > 0;
  }
}

