import type { PasswordHasher } from './password-hasher.service';
import { Role } from './role.enum';
import { UserSeeder } from './user-seeder.service';

const fakeHasher: Pick<PasswordHasher, 'hash' | 'verify'> = {
  hash: (plainPassword) => Promise.resolve(`hash:${plainPassword}`),
  verify: () => Promise.resolve(false),
};

describe('UserSeeder', () => {
  const seeder = new UserSeeder(fakeHasher);

  it('siembra admin y manager con la contraseña hasheada', async () => {
    await expect(seeder.usersToCreate(new Set())).resolves.toEqual([
      { username: 'admin@prueba.local', role: Role.Admin, passwordHash: 'hash:Admin123!' },
      { username: 'manager@prueba.local', role: Role.Manager, passwordHash: 'hash:Manager123!' },
    ]);
  });

  it('omite los usuarios que ya existen', async () => {
    const users = await seeder.usersToCreate(new Set(['admin@prueba.local']));

    expect(users.map((user) => user.username)).toEqual(['manager@prueba.local']);
  });
});
