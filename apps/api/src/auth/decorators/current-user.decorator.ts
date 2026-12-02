import { createParamDecorator, type ExecutionContext, UnauthorizedException } from '@nestjs/common';
import type { AuthenticatedRequest } from '../authenticated-request';
import { INVALID_TOKEN_MESSAGE } from '../jwt-auth.guard';
import type { JwtPayload } from '../jwt-payload';

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): JwtPayload => {
    const { user } = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (!user) {
      throw new UnauthorizedException(INVALID_TOKEN_MESSAGE);
    }
    return user;
  },
);
