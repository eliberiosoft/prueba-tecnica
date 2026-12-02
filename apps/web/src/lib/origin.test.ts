import { isOriginAllowed } from './origin';

const PUBLIC_ORIGIN = 'http://localhost';

describe('isOriginAllowed', () => {
  it.each(['POST', 'PUT', 'PATCH', 'DELETE'])('acepta %s con el origen público', (method) => {
    expect(isOriginAllowed(method, PUBLIC_ORIGIN, PUBLIC_ORIGIN)).toBe(true);
  });

  it.each(['POST', 'PUT', 'PATCH', 'DELETE'])('rechaza %s sin header Origin', (method) => {
    expect(isOriginAllowed(method, null, PUBLIC_ORIGIN)).toBe(false);
  });

  it('rechaza una escritura desde otro origen', () => {
    expect(isOriginAllowed('POST', 'http://malicioso.example', PUBLIC_ORIGIN)).toBe(false);
  });

  it('no exige Origin en lecturas', () => {
    expect(isOriginAllowed('GET', null, PUBLIC_ORIGIN)).toBe(true);
  });
});
