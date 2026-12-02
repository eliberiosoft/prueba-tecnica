import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PasswordHasher } from './password-hasher.service';
import type { User } from './user.entity';
import { UsersRepository } from './users.repository';

export const MIN_PASSWORD_LENGTH = 8;

@Injectable()
export class UsersService {
  constructor(
    private readonly repository: UsersRepository,
    private readonly hasher: PasswordHasher,
  ) {}

  findByUsername(username: string): Promise<User | null> {
    return this.repository.findByUsername(username);
  }

  async resetPassword(username: string, newPassword: string): Promise<void> {
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      throw new BadRequestException(
        `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres`,
      );
    }
    const user = await this.repository.findByUsername(username);
    if (!user) {
      throw new NotFoundException(`El usuario ${username} no existe`);
    }
    await this.repository.updatePasswordHash(user.id, await this.hasher.hash(newPassword));
  }
}
