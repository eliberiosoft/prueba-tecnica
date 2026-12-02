import type { ExecutionContext } from '@nestjs/common';
import { ExecutionContextHost } from '@nestjs/core/helpers/execution-context-host';
import { Role } from '../users/role.enum';
import type { AuthenticatedRequest } from './authenticated-request';
import { Public } from './decorators/public.decorator';
import { Roles } from './decorators/roles.decorator';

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
