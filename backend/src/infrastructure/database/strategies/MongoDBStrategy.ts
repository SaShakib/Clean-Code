import { MongoClient, Db } from 'mongodb';
import { DatabaseStrategy } from './DatabaseStrategy';

// Concrete Strategy - MongoDB implementation
export class MongoDBStrategy implements DatabaseStrategy {
  private client: MongoClient | null = null;
  private db: Db | null = null;

  constructor(private uri: string, private dbName: string) {}

  async connect(): Promise<void> {
    if (!this.client) {
      this.client = new MongoClient(this.uri);
      await this.client.connect();
      this.db = this.client.db(this.dbName);
    }
  }

  async disconnect(): Promise<void> {
    if (this.client) {
      await this.client.close();
      this.client = null;
      this.db = null;
    }
  }

  isConnected(): boolean {
    return this.client !== null && this.db !== null;
  }

  getDb(): Db {
    if (!this.db) {
      throw new Error('Database not connected');
    }
    return this.db;
  }
}

