// Strategy Pattern - Open/Closed Principle (SOLID)
// Allows switching between PostgreSQL and MongoDB without changing client code

export interface DatabaseStrategy {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  isConnected(): boolean;
}

