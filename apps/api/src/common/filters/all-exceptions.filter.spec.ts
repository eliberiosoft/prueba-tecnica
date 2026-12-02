import {
  type ArgumentsHost,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import type { ValidationError } from 'class-validator';
import { UpcAlreadyExistsError } from '../../products/errors/upc-already-exists.error';
import { DomainError } from '../errors/domain-error';
import { INVALID_DATA_MESSAGE, toValidationException } from '../validation/validation-pipe';
import {
  AllExceptionsFilter,
  type ErrorResponseBody,
  ROUTE_NOT_FOUND_MESSAGE,
  UNEXPECTED_ERROR_MESSAGE,
} from './all-exceptions.filter';

const REQUEST_ID = 'abc12345-request';

class UnmappedDomainError extends DomainError {
  constructor() {
    super('Regla interna sin traducción HTTP');
  }
}

function respond(exception: unknown): ErrorResponseBody {
  let sent: ErrorResponseBody | undefined;
  const response = {
    status: () => response,
    json: (body: ErrorResponseBody) => {
      sent = body;
    },
  };
  const request = { headers: { 'x-request-id': REQUEST_ID }, method: 'GET', url: '/products' };
  const host = {
    switchToHttp: () => ({ getRequest: () => request, getResponse: () => response }),
  } as unknown as ArgumentsHost;
  new AllExceptionsFilter().catch(exception, host);
  if (!sent) {
    throw new Error('El filtro no respondió');
  }
  return sent;
}

describe('AllExceptionsFilter', () => {
  let loggedErrors: unknown[][];

  beforeEach(() => {
    loggedErrors = [];
    jest.spyOn(Logger.prototype, 'error').mockImplementation((...args: unknown[]) => {
      loggedErrors.push(args);
    });
  });

  afterEach(() => jest.restoreAllMocks());

  it('responde una excepción de Nest con su código, su mensaje y el requestId', () => {
    expect(respond(new NotFoundException('El producto no existe'))).toEqual({
      statusCode: 404,
      message: 'El producto no existe',
      requestId: REQUEST_ID,
    });
  });

  it('incluye los campos inválidos en un 400 de validación', () => {
    const errors = [
      { property: 'upcCode', constraints: { isNotEmpty: 'El código UPC es obligatorio' } },
    ] as ValidationError[];
    expect(respond(toValidationException(errors))).toEqual({
      statusCode: 400,
      message: INVALID_DATA_MESSAGE,
      errors: [{ field: 'upcCode', message: 'El código UPC es obligatorio' }],
      requestId: REQUEST_ID,
    });
  });

  it('conserva el mensaje en español de un 401', () => {
    expect(respond(new UnauthorizedException('Usuario o contraseña incorrectos')).message).toBe(
      'Usuario o contraseña incorrectos',
    );
  });

  it('traduce el 404 de una ruta inexistente', () => {
    expect(respond(new NotFoundException('Cannot GET /nada')).message).toBe(
      ROUTE_NOT_FOUND_MESSAGE,
    );
  });

  it('traduce el UPC duplicado a 409 con su mensaje y el requestId', () => {
    expect(respond(new UpcAlreadyExistsError())).toEqual({
      statusCode: 409,
      message: 'El código UPC ya existe',
      requestId: REQUEST_ID,
    });
    expect(loggedErrors).toHaveLength(0);
  });

  it('trata un error de dominio sin traducción como inesperado y no expone su mensaje', () => {
    const body = respond(new UnmappedDomainError());

    expect(body).toEqual({
      statusCode: 500,
      message: UNEXPECTED_ERROR_MESSAGE,
      requestId: REQUEST_ID,
    });
    expect(loggedErrors).toHaveLength(1);
  });

  it('oculta el detalle de un error inesperado y lo deja solo en el log con el requestId', () => {
    const body = respond(new Error('relation "products" does not exist'));

    expect(body).toEqual({
      statusCode: 500,
      message: UNEXPECTED_ERROR_MESSAGE,
      requestId: REQUEST_ID,
    });
    expect(JSON.stringify(body)).not.toContain('relation');
    expect(loggedErrors).toHaveLength(1);
    expect(String(loggedErrors[0][0])).toContain(REQUEST_ID);
    expect(String(loggedErrors[0][1])).toContain('relation "products" does not exist');
  });
});
