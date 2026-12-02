import { Injectable } from '@nestjs/common';
import type { User } from './user.entity';
import { UsersRepository } from './users.repository';

@Injectable()
export class UsersService {
  constructor(private readonly repository: UsersRepository) {}

  findByUsername(username: string): Promise<User | null> {
    return this.repository.findByUsername(username);
  }
}
