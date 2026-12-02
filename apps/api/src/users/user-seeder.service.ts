import { Injectable } from '@nestjs/common';
import { PasswordHasher } from './password-hasher.service';
import type { Role } from './role.enum';
import { SEED_USERS } from './seed-users';

export interface NewUser {
  username: string;
  passwordHash: string;
  role: Role;
}

@Injectable()
export class UserSeeder {
  constructor(private readonly hasher: PasswordHasher) {}

  seedUsernames(): string[] {
    return SEED_USERS.map((user) => user.username);
  }

  usersToCreate(existingUsernames: ReadonlySet<string>): Promise<NewUser[]> {
    const missing = SEED_USERS.filter((user) => !existingUsernames.has(user.username));
    return Promise.all(
      missing.map(async ({ username, password, role }) => ({
        username,
        role,
        passwordHash: await this.hasher.hash(password),
      })),
    );
  }
}
