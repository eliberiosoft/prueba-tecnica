import {
  hasErrors,
  mapApiFieldErrors,
  validateProductInput,
  VALIDATION_MESSAGES,
} from './product-validation';

const validInput = {
  upcCode: '123456789012',
  upcDescription: '',
  categoryCode: 'BEB',
  subCategoryCode: 'BEB-ENE',
};

describe('validateProductInput', () => {
  it('acepta un producto completo sin descripción', () => {
    expect(hasErrors(validateProductInput(validInput))).toBe(false);
  });

  it('exige el UPC, la categoría y la subcategoría', () => {
    expect(
      validateProductInput({
        upcCode: '',
        upcDescription: '',
        categoryCode: '',
        subCategoryCode: '',
      }),
    ).toEqual({
      upcCode: VALIDATION_MESSAGES.upcRequired,
      categoryCode: VALIDATION_MESSAGES.categoryRequired,
      subCategoryCode: VALIDATION_MESSAGES.subcategoryRequired,
    });
  });

  it.each(['12345', '1234567890123', '12345678901a'])('rechaza el UPC %p', (upcCode) => {
    expect(validateProductInput({ ...validInput, upcCode }).upcCode).toBe(
      VALIDATION_MESSAGES.upcFormat,
    );
  });
});

describe('mapApiFieldErrors', () => {
  it('toma el primer mensaje de cada campo conocido', () => {
    expect(
      mapApiFieldErrors([
        { field: 'categoryCode', message: 'La categoría es obligatoria' },
        { field: 'categoryCode', message: 'La categoría debe ser texto' },
        { field: 'otro', message: 'Ignorado' },
      ]),
    ).toEqual({ categoryCode: 'La categoría es obligatoria' });
  });
});
