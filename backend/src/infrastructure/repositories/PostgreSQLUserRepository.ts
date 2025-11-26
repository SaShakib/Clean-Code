import { User } from '@domain/entities/User';
import { IUserRepository } from '@domain/repositories/IUserRepository';
import { PostgreSQLStrategy } from '../database/strategies/PostgreSQLStrategy';

// Repository Pattern - Single Responsibility Principle (SOLID)
// Concrete implementation for PostgreSQL
export class PostgreSQLUserRepository implements IUserRepository {
  constructor(private dbStrategy: PostgreSQLStrategy) {}

  async findById(id: string): Promise<User | null> {
    const user = await this.dbStrategy.getClient().user.findUnique({
      where: { id },
    });

    if (!user) return null;

    return User.create(
      user.id,
      user.email,
      user.name,
      user.password,
      user.createdAt,
      user.updatedAt
    );
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = await this.dbStrategy.getClient().user.findUnique({
      where: { email },
    });

    if (!user) return null;

    return User.create(
      user.id,
      user.email,
      user.name,
      user.password,
      user.createdAt,
      user.updatedAt
    );
  }

  async findAll(): Promise<User[]> {
    const users = await this.dbStrategy.getClient().user.findMany();
    return users.map(
      (user) =>
        new User(
          user.id,
          user.email,
          user.name,
          user.password,
          user.createdAt,
          user.updatedAt
        )
    );
  }

  async create(user: User): Promise<User> {
    const created = await this.dbStrategy.getClient().user.create({
      data: {
        id: user.id,
        email: user.email,
        name: user.name,
        password: user.password,
      },
    });

    return User.create(
      created.id,
      created.email,
      created.name,
      created.password,
      created.createdAt,
      created.updatedAt
    );
  }

  async update(id: string, user: Partial<User>): Promise<User | null> {
    const updated = await this.dbStrategy.getClient().user.update({
      where: { id },
      data: {
        ...(user.email && { email: user.email }),
        ...(user.name !== undefined && { name: user.name }),
        ...(user.password && { password: user.password }),
      },
    });

    return User.create(
      updated.id,
      updated.email,
      updated.name,
      updated.password,
      updated.createdAt,
      updated.updatedAt
    );
  }

  async delete(id: string): Promise<boolean> {
    try {
      await this.dbStrategy.getClient().user.delete({
        where: { id },
      });
      return true;
    } catch {
      return false;
    }
  }
}

