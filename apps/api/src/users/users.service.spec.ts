import { BadRequestException, NotFoundException } from '@nestjs/common';
import { PasswordHasher } from './password-hasher.service';
import { Role } from './role.enum';
import { User } from './user.entity';
import type { UsersRepository } from './users.repository';
import { UsersService } from './users.service';

class InMemoryUsersRepository implements Pick<
  UsersRepository,
  'findByUsername' | 'updatePasswordHash'
> {
  readonly users = new Map<string, User>();

  findByUsername(username: string): Promise<User | null> {
    return Promise.resolve(this.users.get(username) ?? null);
  }

  updatePasswordHash(userId: number, passwordHash: string): Promise<void> {
    const user = [...this.users.values()].find((candidate) => candidate.id === userId);
    if (user) {
      user.passwordHash = passwordHash;
    }
    return Promise.resolve();
  }
}

describe('UsersService.resetPassword', () => {
  const hasher = new PasswordHasher();
  let repository: InMemoryUsersRepository;
  let service: UsersService;

  beforeEach(async () => {
    repository = new InMemoryUsersRepository();
    repository.users.set(
      'manager@prueba.local',
      Object.assign(new User(), {
        id: 2,
        username: 'manager@prueba.local',
        role: Role.Manager,
        passwordHash: await hasher.hash('Manager123!'),
      }),
    );
    service = new UsersService(repository as unknown as UsersRepository, hasher);
  });

  it('guarda el hash de la nueva contraseña y la anterior deja de valer', async () => {
    await service.resetPassword('manager@prueba.local', 'NuevaClave2026');

    const { passwordHash } = repository.users.get('manager@prueba.local') ?? new User();
    await expect(hasher.verify(passwordHash, 'NuevaClave2026')).resolves.toBe(true);
    await expect(hasher.verify(passwordHash, 'Manager123!')).resolves.toBe(false);
  });

  it('falla sin cambios si el usuario no existe', async () => {
    await expect(service.resetPassword('nadie@prueba.local', 'NuevaClave2026')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('rechaza una contraseña de menos de 8 caracteres', async () => {
    const before = repository.users.get('manager@prueba.local')?.passwordHash;

    await expect(service.resetPassword('manager@prueba.local', 'corta')).rejects.toThrow(
      BadRequestException,
    );
    expect(repository.users.get('manager@prueba.local')?.passwordHash).toBe(before);
  });
});
