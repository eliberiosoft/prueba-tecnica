import { PasswordHasher } from './password-hasher.service';

describe('PasswordHasher', () => {
  const hasher = new PasswordHasher();

  it('genera un hash argon2id que no contiene la contraseña', async () => {
    const passwordHash = await hasher.hash('Admin123!');

    expect(passwordHash).toMatch(/^\$argon2id\$/);
    expect(passwordHash).not.toContain('Admin123!');
  });

  it('verifica la contraseña correcta y rechaza una incorrecta', async () => {
    const passwordHash = await hasher.hash('Admin123!');

    await expect(hasher.verify(passwordHash, 'Admin123!')).resolves.toBe(true);
    await expect(hasher.verify(passwordHash, 'admin123!')).resolves.toBe(false);
  });
});
