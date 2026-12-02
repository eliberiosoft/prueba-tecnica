import { BadRequestException, ValidationPipe, type ValidationError } from '@nestjs/common';

export const INVALID_DATA_MESSAGE = 'Datos inválidos';

export interface FieldError {
  field: string;
  message: string;
}

export function createValidationPipe(): ValidationPipe {
  return new ValidationPipe({
    whitelist: true,
    transform: true,
    exceptionFactory: toValidationException,
  });
}

export function toValidationException(errors: readonly ValidationError[]): BadRequestException {
  return new BadRequestException({ message: INVALID_DATA_MESSAGE, errors: toFieldErrors(errors) });
}

function toFieldErrors(errors: readonly ValidationError[]): FieldError[] {
  return errors.flatMap((error) =>
    Object.values(error.constraints ?? {}).map((message) => ({ field: error.property, message })),
  );
}
