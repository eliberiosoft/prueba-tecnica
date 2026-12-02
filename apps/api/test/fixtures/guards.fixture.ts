import type { ExecutionContext } from '@nestjs/common';
import { ExecutionContextHost } from '@nestjs/core/helpers/execution-context-host';
import type { AuthenticatedRequest } from '../../src/auth/authenticated-request';
import { Public } from '../../src/auth/decorators/public.decorator';
import { Roles } from '../../src/auth/decorators/roles.decorator';
import { Role } from '../../src/users/role.enum';

class GuardedController {}

function route(...decorators: ClassDecorator[]): () => void {
  const handler = (): void => undefined;
  decorators.forEach((decorate) => decorate(handler));
  return handler;
}

const routes = {
  publicRoute: route(Public()),
  protectedRoute: route(),
  adminRoute: route(Roles(Role.Admin)),
};

export function contextFor(
  routeName: keyof typeof routes,
  request: Partial<AuthenticatedRequest>,
): ExecutionContext {
  return new ExecutionContextHost([request], GuardedController, routes[routeName]);
}
