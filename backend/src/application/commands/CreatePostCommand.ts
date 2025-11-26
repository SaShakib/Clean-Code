// CQRS - Command
import { CreatePostDTO } from '../dtos/CreatePostDTO';

export class CreatePostCommand {
  constructor(
    public readonly data: CreatePostDTO,
    public readonly authorId: string
  ) {}
}

