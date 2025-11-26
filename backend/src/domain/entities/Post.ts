// Domain Entity
export class Post {
  private constructor(
    public readonly id: string,
    public readonly title: string,
    public readonly content: string | null,
    public readonly published: boolean,
    public readonly authorId: string,
    public readonly createdAt: Date,
    public readonly updatedAt: Date
  ) {}

  static create(
    id: string,
    title: string,
    content: string | null,
    published: boolean,
    authorId: string,
    createdAt: Date = new Date(),
    updatedAt: Date = new Date()
  ): Post {
    return new Post(id, title, content, published, authorId, createdAt, updatedAt);
  }

  // Business logic
  publish(): Post {
    return new Post(
      this.id,
      this.title,
      this.content,
      true,
      this.authorId,
      this.createdAt,
      new Date()
    );
  }

  unpublish(): Post {
    return new Post(
      this.id,
      this.title,
      this.content,
      false,
      this.authorId,
      this.createdAt,
      new Date()
    );
  }

  updateContent(content: string): Post {
    return new Post(
      this.id,
      this.title,
      content,
      this.published,
      this.authorId,
      this.createdAt,
      new Date()
    );
  }
}

