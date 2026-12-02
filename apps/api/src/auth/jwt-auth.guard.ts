import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import type { AuthenticatedRequest } from './authenticated-request';
import { IS_PUBLIC_KEY } from './decorators/public.decorator';
import type { JwtPayload } from './jwt-payload';

export const INVALID_TOKEN_MESSAGE = 'Token ausente, inválido o expirado';

const BEARER_PATTERN = /^Bearer (\S+)$/;

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwt: JwtService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean | undefined>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    request.user = await this.verify(request.headers.authorization);
    return true;
  }

  private async verify(authorization: string | undefined): Promise<JwtPayload> {
    const token = BEARER_PATTERN.exec(authorization ?? '')?.[1];
    if (!token) {
      throw new UnauthorizedException(INVALID_TOKEN_MESSAGE);
    }
    try {
      return await this.jwt.verifyAsync<JwtPayload>(token);
    } catch {
      throw new UnauthorizedException(INVALID_TOKEN_MESSAGE);
    }
  }
}
