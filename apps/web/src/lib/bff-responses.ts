import { NextResponse } from 'next/server';
import { HTTP_STATUS } from './http';
import { SESSION_COOKIE } from './session';

export const BFF_MESSAGES = {
  foreignOrigin: 'Origen no permitido',
  notFound: 'Recurso no encontrado',
  noSession: 'La sesión no existe o expiró',
  invalidToken: 'La API devolvió un token inválido',
} as const;

export function jsonMessage(status: number, message: string): NextResponse {
  return NextResponse.json({ message }, { status });
}

export function foreignOriginResponse(): NextResponse {
  return jsonMessage(HTTP_STATUS.forbidden, BFF_MESSAGES.foreignOrigin);
}

export function unauthorizedResponse(): NextResponse {
  const response = jsonMessage(HTTP_STATUS.unauthorized, BFF_MESSAGES.noSession);
  response.cookies.delete(SESSION_COOKIE);
  return response;
}
