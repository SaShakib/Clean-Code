// CQRS - Command (Write operation)
import { CreateUserDTO } from '../dtos/CreateUserDTO';

export class CreateUserCommand {
  constructor(public readonly data: CreateUserDTO) {}
}

