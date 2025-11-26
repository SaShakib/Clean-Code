// Domain Entity - Pure business logic, no infrastructure dependencies
export class User {
  private constructor(
    public readonly id: string,
    public readonly email: string,
    public readonly name: string | null,
    public readonly password: string,
    public readonly createdAt: Date,
    public readonly updatedAt: Date
  ) {}

  static create(
    id: string,
    email: string,
    name: string | null,
    password: string,
    createdAt: Date = new Date(),
    updatedAt: Date = new Date()
  ): User {
    return new User(id, email, name, password, createdAt, updatedAt);
  }

  // Business logic methods
  updateName(name: string): User {
    return new User(
      this.id,
      this.email,
      name,
      this.password,
      this.createdAt,
      new Date()
    );
  }

  // Value object validation
  static validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}

