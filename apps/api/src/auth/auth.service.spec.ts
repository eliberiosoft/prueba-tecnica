import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { PasswordHasher } from '../users/password-hasher.service';
import { Role } from '../users/role.enum';
import { User } from '../users/user.entity';
import type { UsersService } from '../users/users.service';
import { AuthService, INVALID_CREDENTIALS_MESSAGE } from './auth.service';
import type { JwtPayload } from './jwt-payload';

const SECRET = 's'.repeat(64);
const ONE_HOUR_IN_SECONDS = 3600;

const admin = Object.assign(new User(), {
  id: 1,
  username: 'admin@prueba.local',
  passwordHash: 'hash:Admin123!',
  role: Role.Admin,
});

describe('AuthService', () => {
  const verifiedHashes: string[] = [];
  const hasher: Pick<PasswordHasher, 'hash' | 'verify'> = {
    hash: (plain) => Promise.resolve(`hash:${plain}`),
    verify: (passwordHash, plain) => {
      verifiedHashes.push(passwordHash);
      return Promise.resolve(passwordHash === `hash:${plain}`);
    },
  };
  const users: Pick<UsersService, 'findByUsername'> = {
    findByUsername: (username) => Promise.resolve(username === admin.username ? admin : null),
  };
  const jwt = new JwtService({
    secret: SECRET,
    signOptions: { algorithm: 'HS256', expiresIn: ONE_HOUR_IN_SECONDS },
  });
  const service = new AuthService(users as UsersService, hasher, jwt);

  beforeEach(() => {
    verifiedHashes.length = 0;
  });

  it('devuelve un token HS256 con el rol, que expira en una hora', async () => {
    const { accessToken } = await service.login('admin@prueba.local', 'Admin123!');

    const [header] = accessToken.split('.');
    const payload = await jwt.verifyAsync<JwtPayload & { iat: number; exp: number }>(accessToken);
    expect(JSON.parse(Buffer.from(header, 'base64url').toString())).toMatchObject({ alg: 'HS256' });
    expect(payload).toMatchObject({ sub: 1, username: 'admin@prueba.local', role: Role.Admin });
    expect(payload.exp - payload.iat).toBe(ONE_HOUR_IN_SECONDS);
  });

  it('responde 401 con el mensaje único si la contraseña es incorrecta', async () => {
    await expect(service.login('admin@prueba.local', 'otra')).rejects.toEqual(
      new UnauthorizedException(INVALID_CREDENTIALS_MESSAGE),
    );
  });

  it('responde el mismo 401 si el usuario no existe', async () => {
    await expect(service.login('nadie@prueba.local', 'Admin123!')).rejects.toEqual(
      new UnauthorizedException(INVALID_CREDENTIALS_MESSAGE),
    );
  });

  it('verifica igualmente una contraseña cuando el usuario no existe', async () => {
    await service.login('nadie@prueba.local', 'x').catch(() => undefined);

    expect(verifiedHashes).toHaveLength(1);
    expect(verifiedHashes[0]).toMatch(/^\$argon2id\$/);
  });
});
