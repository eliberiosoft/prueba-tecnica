import { BadRequestException, ParseIntPipe } from '@nestjs/common';

export const INVALID_PRODUCT_ID_MESSAGE = 'El Id del producto debe ser un número entero';

export const productIdPipe = new ParseIntPipe({
  exceptionFactory: () => new BadRequestException(INVALID_PRODUCT_ID_MESSAGE),
});
