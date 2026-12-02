import type { ApiFieldError, FieldErrors, ProductField, ProductInput } from './types';

const UPC_PATTERN = /^\d{12}$/;
const PRODUCT_FIELDS: readonly string[] = [
  'upcCode',
  'upcDescription',
  'categoryCode',
  'subCategoryCode',
];

export const VALIDATION_MESSAGES = {
  upcRequired: 'El código UPC es obligatorio',
  upcFormat: 'El código UPC debe tener exactamente 12 dígitos',
  categoryRequired: 'La categoría es obligatoria',
  subcategoryRequired: 'La subcategoría es obligatoria',
} as const;

function validateUpc(upcCode: string): string | undefined {
  if (upcCode.trim() === '') {
    return VALIDATION_MESSAGES.upcRequired;
  }
  return UPC_PATTERN.test(upcCode.trim()) ? undefined : VALIDATION_MESSAGES.upcFormat;
}

export function validateProductInput(input: ProductInput): FieldErrors {
  const errors: FieldErrors = {
    upcCode: validateUpc(input.upcCode),
    categoryCode: input.categoryCode ? undefined : VALIDATION_MESSAGES.categoryRequired,
    subCategoryCode: input.subCategoryCode ? undefined : VALIDATION_MESSAGES.subcategoryRequired,
  };
  return Object.fromEntries(
    Object.entries(errors).filter(([, message]) => message !== undefined),
  ) as FieldErrors;
}

export function hasErrors(errors: FieldErrors): boolean {
  return Object.keys(errors).length > 0;
}

function isProductField(field: string): field is ProductField {
  return PRODUCT_FIELDS.includes(field);
}

export function mapApiFieldErrors(apiErrors: readonly ApiFieldError[]): FieldErrors {
  const errors: FieldErrors = {};
  for (const { field, message } of apiErrors) {
    if (isProductField(field) && !errors[field]) {
      errors[field] = message;
    }
  }
  return errors;
}
