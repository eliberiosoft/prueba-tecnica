'use client';

import { useRef, useState, type ChangeEvent } from 'react';
import { FieldError, fieldErrorId } from '@/components/forms/field-error';
import { FIELD_CONTROL, FIELD_LABEL, FIELD_STACK } from '@/components/ui/styles';
import { fetchSubcategories } from '@/lib/bff-client';
import type { Category, FieldErrors, Subcategory } from '@/lib/types';

interface CategorySubcategorySelectProps {
  categories: Category[];
  initialSubcategories: Subcategory[];
  categoryCode: string;
  subCategoryCode: string;
  errors: FieldErrors;
  onCategoryChange: (categoryCode: string) => void;
  onSubcategoryChange: (subCategoryCode: string) => void;
}

const CATEGORY_ID = 'categoryCode';
const SUBCATEGORY_ID = 'subCategoryCode';

export function CategorySubcategorySelect({
  categories,
  initialSubcategories,
  categoryCode,
  subCategoryCode,
  errors,
  onCategoryChange,
  onSubcategoryChange,
}: CategorySubcategorySelectProps) {
  const [subcategories, setSubcategories] = useState(initialSubcategories);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const latestCategory = useRef(categoryCode);

  async function handleCategoryChange(event: ChangeEvent<HTMLSelectElement>) {
    const code = event.target.value;
    latestCategory.current = code;
    onCategoryChange(code);
    setSubcategories([]);
    setLoadError(null);
    setLoading(Boolean(code));
    if (!code) {
      return;
    }
    const result = await fetchSubcategories(code);
    if (latestCategory.current !== code) {
      return;
    }
    setLoading(false);
    if (result.ok) {
      setSubcategories(result.data);
    } else {
      setLoadError(result.error.message);
    }
  }

  const subcategoryError = loadError ?? errors.subCategoryCode;

  return (
    <>
      <div className={FIELD_STACK}>
        <label htmlFor={CATEGORY_ID} className={FIELD_LABEL}>
          Categoría
        </label>
        <select
          id={CATEGORY_ID}
          className={FIELD_CONTROL}
          value={categoryCode}
          onChange={handleCategoryChange}
          required
          aria-invalid={Boolean(errors.categoryCode)}
          aria-describedby={errors.categoryCode ? fieldErrorId(CATEGORY_ID) : undefined}
        >
          <option value="">Seleccione una categoría</option>
          {categories.map((category) => (
            <option key={category.code} value={category.code}>
              {category.name}
            </option>
          ))}
        </select>
        <FieldError fieldId={CATEGORY_ID} message={errors.categoryCode} />
      </div>
      <div className={FIELD_STACK}>
        <label htmlFor={SUBCATEGORY_ID} className={FIELD_LABEL}>
          SubCategoría
        </label>
        <select
          id={SUBCATEGORY_ID}
          className={FIELD_CONTROL}
          value={subCategoryCode}
          onChange={(event) => onSubcategoryChange(event.target.value)}
          disabled={!categoryCode || loading}
          required
          aria-invalid={Boolean(subcategoryError)}
          aria-describedby={subcategoryError ? fieldErrorId(SUBCATEGORY_ID) : undefined}
        >
          <option value="">
            {loading ? 'Cargando subcategorías…' : 'Seleccione una subcategoría'}
          </option>
          {subcategories.map((subcategory) => (
            <option key={subcategory.code} value={subcategory.code}>
              {subcategory.code}
            </option>
          ))}
        </select>
        <FieldError fieldId={SUBCATEGORY_ID} message={subcategoryError ?? undefined} />
      </div>
    </>
  );
}
