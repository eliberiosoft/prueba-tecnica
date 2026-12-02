import type { Request, Response } from 'express';
import { REQUEST_ID_HEADER, RequestIdMiddleware } from './request-id.middleware';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

function run(received?: string): { request: Request; responseHeader: string | undefined } {
  const request = { headers: received ? { [REQUEST_ID_HEADER]: received } : {} } as Request;
  let responseHeader: string | undefined;
  const response = {
    setHeader: (_name: string, value: string) => {
      responseHeader = value;
    },
  } as unknown as Response;
  new RequestIdMiddleware().use(request, response, () => undefined);
  return { request, responseHeader };
}

describe('RequestIdMiddleware', () => {
  it('genera un UUID cuando la petición no trae X-Request-Id', () => {
    const { request, responseHeader } = run();

    expect(responseHeader).toMatch(UUID);
    expect(request.headers[REQUEST_ID_HEADER]).toBe(responseHeader);
  });

  it('conserva el X-Request-Id válido que envía nginx', () => {
    expect(run('3f0c9a5be1d24c7f8a6b2d1e4c5f6a7b').responseHeader).toBe(
      '3f0c9a5be1d24c7f8a6b2d1e4c5f6a7b',
    );
  });

  it('reemplaza un X-Request-Id con caracteres no permitidos', () => {
    expect(run('<script>alert(1)</script>').responseHeader).toMatch(UUID);
  });
});
