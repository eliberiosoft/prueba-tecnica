import {
  canManageProducts,
  decodeSession,
  readActiveSession,
  sessionCookieOptions,
} from './session';

const NOW_MS = Date.UTC(2026, 0, 1, 12, 0, 0);
const NOW_SECONDS = NOW_MS / 1000;
const ONE_HOUR = 3600;

function encodeSegment(value: unknown): string {
  return Buffer.from(JSON.stringify(value)).toString('base64url');
}

function tokenWith(payload: unknown): string {
  return `${encodeSegment({ alg: 'HS256', typ: 'JWT' })}.${encodeSegment(payload)}.firma`;
}

const validPayload = {
  sub: 1,
  username: 'admin@prueba.local',
  role: 'admin',
  exp: NOW_SECONDS + ONE_HOUR,
};

describe('decodeSession', () => {
  it('lee el payload de un token con la forma esperada', () => {
    expect(decodeSession(tokenWith(validPayload))).toEqual(validPayload);
  });

  it('rechaza un token que no tiene tres segmentos', () => {
    expect(decodeSession('no-es-un-token')).toBeNull();
  });

  it('rechaza un payload que no es JSON', () => {
    expect(decodeSession('a.%%%.c')).toBeNull();
  });

  it('rechaza un rol desconocido', () => {
    expect(decodeSession(tokenWith({ ...validPayload, role: 'root' }))).toBeNull();
  });

  it('rechaza un payload sin exp', () => {
    const { exp, ...withoutExp } = validPayload;
    expect(decodeSession(tokenWith(withoutExp))).toBeNull();
  });
});

describe('readActiveSession', () => {
  it('devuelve la sesión mientras el token no venció', () => {
    expect(readActiveSession(tokenWith(validPayload), NOW_MS)).toEqual(validPayload);
  });

  it('devuelve null con el token vencido', () => {
    const expired = tokenWith({ ...validPayload, exp: NOW_SECONDS - 1 });
    expect(readActiveSession(expired, NOW_MS)).toBeNull();
  });

  it('devuelve null sin cookie', () => {
    expect(readActiveSession(undefined, NOW_MS)).toBeNull();
  });
});

describe('sessionCookieOptions', () => {
  const payload = { ...validPayload, role: 'admin' as const };

  it('usa httpOnly, sameSite strict, path raíz y maxAge hasta exp', () => {
    expect(sessionCookieOptions(payload, 'http://localhost', NOW_MS)).toEqual({
      httpOnly: true,
      sameSite: 'strict',
      path: '/',
      secure: false,
      maxAge: ONE_HOUR,
    });
  });

  it('marca secure cuando el origen público usa https', () => {
    expect(sessionCookieOptions(payload, 'https://catalogo.example', NOW_MS).secure).toBe(true);
  });

  it('nunca devuelve un maxAge negativo', () => {
    const expired = { ...payload, exp: NOW_SECONDS - ONE_HOUR };
    expect(sessionCookieOptions(expired, 'http://localhost', NOW_MS).maxAge).toBe(0);
  });
});

describe('canManageProducts', () => {
  it('permite administrar solo al admin', () => {
    expect(canManageProducts('admin')).toBe(true);
    expect(canManageProducts('manager')).toBe(false);
  });
});
