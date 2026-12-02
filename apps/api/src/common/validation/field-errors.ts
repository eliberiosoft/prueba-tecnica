import { BadRequestException } from '@nestjs/common';
import { INVALID_DATA_MESSAGE } from './validation-pipe';

export function invalidField(field: string, message: string): BadRequestException {
  return new BadRequestException({ message: INVALID_DATA_MESSAGE, errors: [{ field, message }] });
}
