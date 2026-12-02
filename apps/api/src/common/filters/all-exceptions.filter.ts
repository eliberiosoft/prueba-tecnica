import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { UpcAlreadyExistsError } from '../../products/errors/upc-already-exists.error';
import { DomainError } from '../errors/domain-error';
import { requestIdOf } from '../request-id/request-id.middleware';
import type { FieldError } from '../validation/validation-pipe';

export const UNEXPECTED_ERROR_MESSAGE = 'Ocurrió un error inesperado';
export const ROUTE_NOT_FOUND_MESSAGE = 'La ruta no existe';

const FRAMEWORK_ROUTE_NOT_FOUND = /^Cannot [A-Z]+ /;

type DomainErrorType = abstract new (...args: never[]) => DomainError;

const DOMAIN_ERROR_STATUSES: ReadonlyMap<DomainErrorType, HttpStatus> = new Map([
  [UpcAlreadyExistsError, HttpStatus.CONFLICT],
]);

export interface ErrorResponseBody {
  statusCode: number;
  message: string;
  errors?: FieldError[];
  requestId: string;
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const request = http.getRequest<Request>();
    const requestId = requestIdOf(request);
    const body = this.toBody(exception, requestId, request);
    http.getResponse<Response>().status(body.statusCode).json(body);
  }

  private toBody(exception: unknown, requestId: string, request: Request): ErrorResponseBody {
    if (exception instanceof HttpException) {
      return { ...describeHttpException(exception), requestId };
    }
    const domainError = describeDomainError(exception);
    if (domainError) {
      return { ...domainError, requestId };
    }
    this.logger.error(
      `[${requestId}] ${request.method} ${request.url}`,
      exception instanceof Error ? exception.stack : String(exception),
    );
    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: UNEXPECTED_ERROR_MESSAGE,
      requestId,
    };
  }
}

function describeHttpException(exception: HttpException): Omit<ErrorResponseBody, 'requestId'> {
  const statusCode = exception.getStatus();
  const response = exception.getResponse();
  if (typeof response === 'string') {
    return { statusCode, message: response };
  }
  const message = 'message' in response ? response.message : exception.message;
  const errors: FieldError[] =
    'errors' in response && Array.isArray(response.errors)
      ? response.errors.filter(isFieldError)
      : [];
  return {
    statusCode,
    message: translateFrameworkMessage(typeof message === 'string' ? message : exception.message),
    ...(errors.length > 0 ? { errors } : {}),
  };
}

function describeDomainError(exception: unknown): Omit<ErrorResponseBody, 'requestId'> | null {
  if (!(exception instanceof DomainError)) {
    return null;
  }
  const mapped = [...DOMAIN_ERROR_STATUSES].find(([type]) => exception instanceof type);
  return mapped ? { statusCode: mapped[1], message: exception.message } : null;
}

function translateFrameworkMessage(message: string): string {
  return FRAMEWORK_ROUTE_NOT_FOUND.test(message) ? ROUTE_NOT_FOUND_MESSAGE : message;
}

function isFieldError(value: unknown): value is FieldError {
  return (
    typeof value === 'object' &&
    value !== null &&
    'field' in value &&
    typeof value.field === 'string' &&
    'message' in value &&
    typeof value.message === 'string'
  );
}
