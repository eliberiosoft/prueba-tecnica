import { ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { contextFor } from '../../test/fixtures/guards.fixture';
import { Role } from '../users/role.enum';
import { FORBIDDEN_MESSAGE, RolesGuard } from './roles.guard';

function userWith(role: Role): { user: { sub: number; username: string; role: Role } } {
  return { user: { sub: 1, username: `${role}@prueba.local`, role } };
}

describe('RolesGuard', () => {
  const guard = new RolesGuard(new Reflector());

  it('responde 403 a un manager en una ruta de admin', () => {
    expect(() => guard.canActivate(contextFor('adminRoute', userWith(Role.Manager)))).toThrow(
      new ForbiddenException(FORBIDDEN_MESSAGE),
    );
  });

  it('deja pasar a un admin en una ruta de admin', () => {
    expect(guard.canActivate(contextFor('adminRoute', userWith(Role.Admin)))).toBe(true);
  });

  it('deja pasar a cualquier rol en una ruta sin roles declarados', () => {
    expect(guard.canActivate(contextFor('protectedRoute', userWith(Role.Manager)))).toBe(true);
  });
});
