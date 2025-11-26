import { User } from '@domain/entities/User';
import { IUserRepository } from '@domain/repositories/IUserRepository';
import { MongoDBStrategy } from '../database/strategies/MongoDBStrategy';
import { ObjectId } from 'mongodb';

// Repository Pattern - Concrete implementation for MongoDB
export class MongoDBUserRepository implements IUserRepository {
  private collection = 'users';

  constructor(private dbStrategy: MongoDBStrategy) {}

  async findById(id: string): Promise<User | null> {
    const db = this.dbStrategy.getDb();
    const user = await db.collection(this.collection).findOne({ _id: new ObjectId(id) });

    if (!user) return null;

    return User.create(
      user._id.toString(),
      user.email,
      user.name,
      user.password,
      user.createdAt,
      user.updatedAt
    );
  }

  async findByEmail(email: string): Promise<User | null> {
    const db = this.dbStrategy.getDb();
    const user = await db.collection(this.collection).findOne({ email });

    if (!user) return null;

    return User.create(
      user._id.toString(),
      user.email,
      user.name,
      user.password,
      user.createdAt,
      user.updatedAt
    );
  }

  async findAll(): Promise<User[]> {
    const db = this.dbStrategy.getDb();
    const users = await db.collection(this.collection).find({}).toArray();

    return users.map(
      (user) =>
        User.create(
          user._id.toString(),
          user.email,
          user.name,
          user.password,
          user.createdAt,
          user.updatedAt
        )
    );
  }

  async create(user: User): Promise<User> {
    const db = this.dbStrategy.getDb();
    const doc = {
      _id: new ObjectId(user.id),
      email: user.email,
      name: user.name,
      password: user.password,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };

    await db.collection(this.collection).insertOne(doc);

    return user;
  }

  async update(id: string, user: Partial<User>): Promise<User | null> {
    const db = this.dbStrategy.getDb();
    const updateData: any = {
      updatedAt: new Date(),
    };

    if (user.email) updateData.email = user.email;
    if (user.name !== undefined) updateData.name = user.name;
    if (user.password) updateData.password = user.password;

    const result = await db
      .collection(this.collection)
      .findOneAndUpdate(
        { _id: new ObjectId(id) },
        { $set: updateData },
        { returnDocument: 'after' }
      );

    if (!result.value) return null;

    const updated = result.value;
    return User.create(
      updated._id.toString(),
      updated.email,
      updated.name,
      updated.password,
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

