// CQRS - Query (Read operation)
export class GetUserQuery {
  constructor(public readonly userId: string) {}
}

