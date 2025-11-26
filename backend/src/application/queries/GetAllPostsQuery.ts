// CQRS - Query
export class GetAllPostsQuery {
  constructor(public readonly authorId?: string) {}
}

