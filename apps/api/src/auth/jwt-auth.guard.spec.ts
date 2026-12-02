import { UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { contextFor } from '../../test/fixtures/guards.fixture';
import { Role } from '../users/role.enum';
import type { AuthenticatedRequest } from './authenticated-request';
import { INVALID_TOKEN_MESSAGE, JwtAuthGuard } from './jwt-auth.guard';

const SECRET = 's'.repeat(64);
const payload = { sub: 2, username: 'manager@prueba.local', role: Role.Manager };

describe('JwtAuthGuard', () => {
  const jwt = new JwtService({
    secret: SECRET,
    signOptions: { algorithm: 'HS256', expiresIn: 3600 },
    verifyOptions: { algorithms: ['HS256'] },
  });
  const guard = new JwtAuthGuard(new Reflector(), jwt);

  function requestWith(authorization?: string): Partial<AuthenticatedRequest> {
    return { headers: authorization ? { authorization } : {} };
  }

  async function expectRejected(authorization?: string): Promise<void> {
    await expect(
      guard.canActivate(contextFor('protectedRoute', requestWith(authorization))),
    ).rejects.toEqual(new UnauthorizedException(INVALID_TOKEN_MESSAGE));
  }

  it('deja pasar una ruta pública sin token', async () => {
    await expect(guard.canActivate(contextFor('publicRoute', requestWith()))).resolves.toBe(true);
  });

  it('acepta un Bearer válido y deja el usuario en la petición', async () => {
    const request = requestWith(`Bearer ${await jwt.signAsync(payload)}`);

    await expect(guard.canActivate(contextFor('protectedRoute', request))).resolves.toBe(true);
    expect(request.user).toMatchObject(payload);
  });

  it('rechaza una petición sin token', async () => {
    await expectRejected();
  });

  it('rechaza un header que no es Bearer', async () => {
    await expectRejected(`Token ${await jwt.signAsync(payload)}`);
  });

  it('rechaza un token firmado con otro secreto', async () => {
    const forged = await new JwtService({ secret: 'x'.repeat(64) }).signAsync(payload);

    await expectRejected(`Bearer ${forged}`);
  });

  it('rechaza un token firmado con otro algoritmo, aunque use el mismo secreto', async () => {
    const otherAlgorithm = await jwt.signAsync(payload, { algorithm: 'HS512' });

    await expectRejected(`Bearer ${otherAlgorithm}`);
  });

  it('rechaza un token sin firma (alg none)', async () => {
    const encode = (value: object): string =>
      Buffer.from(JSON.stringify(value)).toString('base64url');
    const unsigned = `${encode({ alg: 'none', typ: 'JWT' })}.${encode(payload)}.`;

    await expectRejected(`Bearer ${unsigned}`);
  });

  it('rechaza un token expirado', async () => {
    const expired = await jwt.signAsync(payload, { expiresIn: -1 });

    await expectRejected(`Bearer ${expired}`);
  });
});
