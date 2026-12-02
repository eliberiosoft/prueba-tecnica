'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { FieldError, fieldErrorId } from '@/components/forms/field-error';
import { CategorySubcategorySelect } from '@/components/products/category-subcategory-select';
import { ALERT, BUTTON, FIELD_CONTROL, FIELD_LABEL, FIELD_STACK } from '@/components/ui/styles';
import { createProduct, updateProduct, type BffResult } from '@/lib/bff-client';
import { HTTP_STATUS } from '@/lib/http';
import { ROUTES } from '@/lib/paths';
import { hasErrors, mapApiFieldErrors, validateProductInput } from '@/lib/product-validation';
import type {
  Category,
  FieldErrors,
  ProductInput,
  ProductResponse,
  Subcategory,
} from '@/lib/types';

interface ProductFormProps {
  productId?: number;
  initialValues: ProductInput;
  categories: Category[];
  initialSubcategories: Subcategory[];
}

const UPC_ID = 'upcCode';
const DESCRIPTION_ID = 'upcDescription';
const UPC_LENGTH = 12;
const DESCRIPTION_MAX_LENGTH = 255;

function saveProduct(productId: number | undefined, values: ProductInput) {
  return productId === undefined ? createProduct(values) : updateProduct(productId, values);
}

function errorsFromResult(result: Exclude<BffResult<ProductResponse>, { ok: true }>): FieldErrors {
  if (result.status === HTTP_STATUS.conflict) {
    return { upcCode: result.error.message };
  }
  return mapApiFieldErrors(result.error.errors ?? []);
}

export function ProductForm({
  productId,
  initialValues,
  categories,
  initialSubcategories,
}: ProductFormProps) {
  const router = useRouter();
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function updateField(field: keyof ProductInput, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  function changeCategory(categoryCode: string) {
    setValues((current) => ({ ...current, categoryCode, subCategoryCode: '' }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    const validationErrors = validateProductInput(values);
    setErrors(validationErrors);
    if (hasErrors(validationErrors)) {
      return;
    }
    setSubmitting(true);
    const result = await saveProduct(productId, values);
    if (result.ok) {
      const notice = productId === undefined ? 'creado' : 'actualizado';
      router.push(`${ROUTES.products}?aviso=${notice}`);
      router.refresh();
      return;
    }
    setSubmitting(false);
    const apiErrors = errorsFromResult(result);
    setErrors(apiErrors);
    if (!hasErrors(apiErrors)) {
      setFormError(result.error.message);
    }
  }

  return (
    <form
      className="grid max-w-2xl gap-5 rounded-lg border border-gray-200 bg-white p-6 shadow-xs"
      onSubmit={handleSubmit}
      noValidate
    >
      <div className={FIELD_STACK}>
        <label htmlFor={UPC_ID} className={FIELD_LABEL}>
          UpcCode
        </label>
        <input
          id={UPC_ID}
          className={`${FIELD_CONTROL} font-mono`}
          value={values.upcCode}
          onChange={(event) => updateField('upcCode', event.target.value)}
          inputMode="numeric"
          maxLength={UPC_LENGTH}
          required
          aria-invalid={Boolean(errors.upcCode)}
          aria-describedby={errors.upcCode ? fieldErrorId(UPC_ID) : undefined}
        />
        <span className="text-sm text-gray-600">12 dígitos.</span>
        <FieldError fieldId={UPC_ID} message={errors.upcCode} />
      </div>
      <div className={FIELD_STACK}>
        <label htmlFor={DESCRIPTION_ID} className={FIELD_LABEL}>
          UpcDescription (opcional)
        </label>
        <input
          id={DESCRIPTION_ID}
          className={FIELD_CONTROL}
          value={values.upcDescription}
          onChange={(event) => updateField('upcDescription', event.target.value)}
          maxLength={DESCRIPTION_MAX_LENGTH}
          aria-invalid={Boolean(errors.upcDescription)}
          aria-describedby={errors.upcDescription ? fieldErrorId(DESCRIPTION_ID) : undefined}
        />
        <FieldError fieldId={DESCRIPTION_ID} message={errors.upcDescription} />
      </div>
      <CategorySubcategorySelect
        categories={categories}
        initialSubcategories={initialSubcategories}
        categoryCode={values.categoryCode}
        subCategoryCode={values.subCategoryCode}
        errors={errors}
        onCategoryChange={changeCategory}
        onSubcategoryChange={(code) => updateField('subCategoryCode', code)}
      />
      {formError && (
        <p className={ALERT.error} role="alert">
          {formError}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2 border-t border-gray-200 pt-5">
        <button className={BUTTON.primary} type="submit" disabled={submitting}>
          {submitting ? 'Guardando…' : 'Guardar'}
        </button>
        <Link className={BUTTON.secondary} href={ROUTES.products}>
          Cancelar
        </Link>
      </div>
    </form>
  );
}
