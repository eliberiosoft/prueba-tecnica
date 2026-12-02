import { BadRequestException } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { json, type NextFunction, type Request, type Response } from 'express';

export const MALFORMED_REQUEST_MESSAGE = 'La petición no tiene un formato válido';

const BODY_PARSE_FAILED = 'entity.parse.failed';

export function configureHttpApp(app: NestExpressApplication): void {
  app.use(json());
  app.use(rejectMalformedJson);
}

function rejectMalformedJson(
  error: unknown,
  _request: Request,
  _response: Response,
  next: NextFunction,
): void {
  const isParseFailure =
    typeof error === 'object' &&
    error !== null &&
    'type' in error &&
    error.type === BODY_PARSE_FAILED;
  next(isParseFailure ? new BadRequestException(MALFORMED_REQUEST_MESSAGE) : error);
}
