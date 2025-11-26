import { PrismaClient } from '@prisma/client';
import { DatabaseStrategy } from './DatabaseStrategy';

// Concrete Strategy - PostgreSQL implementation
export class PostgreSQLStrategy implements DatabaseStrategy {
  private client: PrismaClient | null = null;

  async connect(): Promise<void> {
    if (!this.client) {
      this.client = new PrismaClient();
      await this.client.$connect();
    }
  }

  async disconnect(): Promise<void> {
    if (this.client) {
      await this.client.$disconnect();
      this.client = null;
    }
  }

  isConnected(): boolean {
    return this.client !== null;
  }

  getClient(): PrismaClient {
    if (!this.client) {
      throw new Error('Database not connected');
    }
    return this.client;
  }
}

