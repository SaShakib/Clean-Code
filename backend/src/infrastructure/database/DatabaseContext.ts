import { DatabaseStrategy } from './strategies/DatabaseStrategy';
import { PostgreSQLStrategy } from './strategies/PostgreSQLStrategy';
import { MongoDBStrategy } from './strategies/MongoDBStrategy';

// Context class for Strategy Pattern
export class DatabaseContext {
  private strategy: DatabaseStrategy;

  constructor(strategy: 'postgresql' | 'mongodb', mongoUri?: string, mongoDbName?: string) {
    if (strategy === 'postgresql') {
      this.strategy = new PostgreSQLStrategy();
    } else if (strategy === 'mongodb') {
      if (!mongoUri || !mongoDbName) {
        throw new Error('MongoDB URI and database name are required');
      }
      this.strategy = new MongoDBStrategy(mongoUri, mongoDbName);
    } else {
      throw new Error(`Unsupported database strategy: ${strategy}`);
    }
  }

  async connect(): Promise<void> {
    await this.strategy.connect();
  }

  async disconnect(): Promise<void> {
    await this.strategy.disconnect();
  }

  isConnected(): boolean {
    return this.strategy.isConnected();
  }

  getStrategy(): DatabaseStrategy {
    return this.strategy;
  }
}

