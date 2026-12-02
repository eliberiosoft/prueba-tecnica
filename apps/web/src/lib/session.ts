export const SESSION_COOKIE = 'session';

export type Role = 'admin' | 'manager';

export interface SessionPayload {
  sub: number;
  username: string;
  role: Role;
  exp: number;
}

export interface SessionCookieOptions {
  httpOnly: true;
  sameSite: 'strict';
  path: string;
  secure: boolean;
  maxAge: number;
}

const ROLES: readonly string[] = ['admin', 'manager'];
const JWT_PAYLOAD_INDEX = 1;
const JWT_SEGMENT_COUNT = 3;
const MILLISECONDS_PER_SECOND = 1000;
const SECURE_PROTOCOL = 'https:';

function isSessionPayload(value: unknown): value is SessionPayload {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.sub === 'number' &&
    typeof candidate.username === 'string' &&
    typeof candidate.role === 'string' &&
    ROLES.includes(candidate.role) &&
    typeof candidate.exp === 'number'
  );
}

export function decodeSession(token: string): SessionPayload | null {
  const segments = token.split('.');
  if (segments.length !== JWT_SEGMENT_COUNT) {
    return null;
  }
  try {
    const json = Buffer.from(segments[JWT_PAYLOAD_INDEX], 'base64url').toString('utf8');
    const payload: unknown = JSON.parse(json);
    return isSessionPayload(payload) ? payload : null;
  } catch {
    return null;
  }
}

function secondsUntilExpiration(payload: SessionPayload, now: number): number {
  return Math.max(0, payload.exp - Math.floor(now / MILLISECONDS_PER_SECOND));
}

export function readActiveSession(
  token: string | undefined,
  now: number = Date.now(),
): SessionPayload | null {
  const payload = token ? decodeSession(token) : null;
  return payload && secondsUntilExpiration(payload, now) > 0 ? payload : null;
}

export function sessionCookieOptions(
  payload: SessionPayload,
  publicOrigin: string,
  now: number = Date.now(),
): SessionCookieOptions {
  return {
    httpOnly: true,
    sameSite: 'strict',
    path: '/',
    secure: new URL(publicOrigin).protocol === SECURE_PROTOCOL,
    maxAge: secondsUntilExpiration(payload, now),
  };
}

export function canManageProducts(role: Role): boolean {
  return role === 'admin';
}
