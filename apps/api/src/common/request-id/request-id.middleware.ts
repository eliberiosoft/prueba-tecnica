import { Injectable, type NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { randomUUID } from 'node:crypto';

export const REQUEST_ID_HEADER = 'x-request-id';

const VALID_REQUEST_ID = /^[A-Za-z0-9-]{8,64}$/;

@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  use(request: Request, response: Response, next: NextFunction): void {
    const received = request.headers[REQUEST_ID_HEADER];
    const requestId =
      typeof received === 'string' && VALID_REQUEST_ID.test(received) ? received : randomUUID();
    request.headers[REQUEST_ID_HEADER] = requestId;
    response.setHeader(REQUEST_ID_HEADER, requestId);
    next();
  }
}

export function requestIdOf(request: Request): string {
  const requestId = request.headers[REQUEST_ID_HEADER];
  return typeof requestId === 'string' ? requestId : randomUUID();
}
