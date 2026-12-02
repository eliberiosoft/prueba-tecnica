import { BadRequestException } from '@nestjs/common';
import { createValidationPipe } from '../../common/validation/validation-pipe';
import { ProductInputDto } from './product-input.dto';

const validInput = {
  upcCode: '010433218194',
  upcDescription: 'Agua Mineral 1.5L',
  categoryCode: 'BEB',
  subCategoryCode: 'BEB-AGU',
};

async function transform(body: object): Promise<unknown> {
  return createValidationPipe().transform(body, { type: 'body', metatype: ProductInputDto });
}

async function fieldErrors(body: object): Promise<unknown> {
  const error: unknown = await transform(body).catch((caught: unknown) => caught);
  expect(error).toBeInstanceOf(BadRequestException);
  return (error as BadRequestException).getResponse();
}

describe('ProductInputDto', () => {
  it('acepta un producto válido y recorta los espacios', async () => {
    await expect(transform({ ...validInput, upcCode: ' 010433218194 ' })).resolves.toEqual(
      validInput,
    );
  });

  it('descarta la auditoría y el token que envíe el cliente', async () => {
    const result = await transform({
      ...validInput,
      dateAdded: '2020-01-01T00:00:00Z',
      addedBy: 'otro',
      updatedDate: '2020-01-01T00:00:00Z',
      modifiedBy: 'otro',
      token: 'eyJ...',
    });

    expect(result).toEqual(validInput);
  });

  it.each([
    ['upcCode', 'El código UPC es obligatorio'],
    ['categoryCode', 'La categoría es obligatoria'],
    ['subCategoryCode', 'La subcategoría es obligatoria'],
  ])('indica que %s es obligatorio', async (field, message) => {
    const { [field as keyof typeof validInput]: _omitted, ...withoutField } = validInput;

    await expect(fieldErrors(withoutField)).resolves.toMatchObject({
      errors: expect.arrayContaining([{ field, message }]) as unknown,
    });
  });

  it('rechaza un UPC que no tiene 12 dígitos', async () => {
    await expect(fieldErrors({ ...validInput, upcCode: '10433218194' })).resolves.toMatchObject({
      errors: [{ field: 'upcCode', message: 'El código UPC debe tener exactamente 12 dígitos' }],
    });
  });

  it('acepta un producto sin descripción', async () => {
    const { upcDescription: _description, ...withoutDescription } = validInput;

    await expect(transform(withoutDescription)).resolves.toEqual(withoutDescription);
  });
});
