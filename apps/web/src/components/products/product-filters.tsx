'use client';

import {
  useEffect,
  useEffectEvent,
  useOptimistic,
  useRef,
  useState,
  useTransition,
  type ChangeEvent,
} from 'react';
import { useRouter } from 'next/navigation';
import { BUTTON, FIELD_CONTROL, FIELD_LABEL } from '@/components/ui/styles';
import { fetchSubcategories } from '@/lib/bff-client';
import {
  applyFilters,
  hasActiveFilters,
  NO_FILTERS,
  productListHref,
  SEARCH_MAX_LENGTH,
  type ProductListFilters,
  type ProductListQuery,
} from '@/lib/product-list-query';
import { activeSearchDraft, createSearchDraft, type SearchDraft } from '@/lib/search-draft';
import type { Category, Subcategory } from '@/lib/types';

interface ProductFiltersProps {
  query: ProductListQuery;
  categories: Category[];
  subcategories: Subcategory[];
}

interface LoadedSubcategories {
  categoryCode: string;
  items: Subcategory[];
}

const SEARCH_DEBOUNCE_MS = 300;
const SEARCH_ID = 'product-search';
const CATEGORY_ID = 'filter-category';
const SUBCATEGORY_ID = 'filter-subcategory';
const SUBCATEGORY_ERROR_ID = 'filter-subcategory-error';

function visibleSubcategories(
  categoryCode: string,
  loaded: LoadedSubcategories | null,
  serverQuery: ProductListQuery,
  serverSubcategories: Subcategory[],
): Subcategory[] | null {
  if (!categoryCode) {
    return [];
  }
  if (loaded?.categoryCode === categoryCode) {
    return loaded.items;
  }
  return serverQuery.categoryCode === categoryCode ? serverSubcategories : null;
}

export function ProductFilters({ query, categories, subcategories }: ProductFiltersProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [optimisticQuery, setOptimisticQuery] = useOptimistic(query);
  const [draft, setDraft] = useState<SearchDraft | null>(null);
  const [loaded, setLoaded] = useState<LoadedSubcategories | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const latestCategory = useRef(query.categoryCode);

  const subcategoryOptions = visibleSubcategories(
    optimisticQuery.categoryCode,
    loaded,
    query,
    subcategories,
  );
  const loadingSubcategories = subcategoryOptions === null;
  const searchDraft = activeSearchDraft(draft, optimisticQuery.search);

  function navigate(changes: Partial<ProductListFilters>) {
    const next = applyFilters(optimisticQuery, changes);
    startTransition(() => {
      setOptimisticQuery(next);
      router.replace(productListHref(next), { scroll: false });
    });
  }

  function submitSearch(value: string) {
    if (value.trim() !== optimisticQuery.search) {
      navigate({ search: value });
    }
  }

  const submitDebouncedSearch = useEffectEvent((value: string) => {
    submitSearch(value);
    setDraft(null);
  });

  useEffect(() => {
    if (searchDraft === null) {
      return;
    }
    const timer = setTimeout(() => submitDebouncedSearch(searchDraft), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [searchDraft]);

  function flushSearch() {
    if (searchDraft !== null) {
      submitSearch(searchDraft);
    }
    setDraft(null);
  }

  async function loadSubcategories(categoryCode: string) {
    latestCategory.current = categoryCode;
    setLoadError(null);
    if (!categoryCode) {
      return;
    }
    const result = await fetchSubcategories(categoryCode);
    if (latestCategory.current !== categoryCode) {
      return;
    }
    if (result.ok) {
      setLoaded({ categoryCode, items: result.data });
    } else {
      setLoadError(result.error.message);
    }
  }

  function handleCategoryChange(event: ChangeEvent<HTMLSelectElement>) {
    const categoryCode = event.target.value;
    navigate({ categoryCode });
    void loadSubcategories(categoryCode);
  }

  function clearFilters() {
    setDraft(null);
    setLoadError(null);
    navigate(NO_FILTERS);
  }

  return (
    <div className="flex flex-col gap-4 border-b border-gray-200 p-4 sm:flex-row sm:flex-wrap sm:items-end">
      <div className="min-w-0 sm:min-w-64 sm:flex-1">
        <label htmlFor={SEARCH_ID} className={FIELD_LABEL}>
          Buscar
        </label>
        <input
          id={SEARCH_ID}
          type="search"
          className={`mt-1 ${FIELD_CONTROL}`}
          placeholder="Descripción o UpcCode"
          maxLength={SEARCH_MAX_LENGTH}
          autoComplete="off"
          value={searchDraft ?? optimisticQuery.search}
          onChange={(event) =>
            setDraft(createSearchDraft(event.target.value, optimisticQuery.search))
          }
          onBlur={flushSearch}
        />
      </div>
      <div className="sm:w-48">
        <label htmlFor={CATEGORY_ID} className={FIELD_LABEL}>
          Categoría
        </label>
        <select
          id={CATEGORY_ID}
          className={`mt-1 ${FIELD_CONTROL}`}
          value={optimisticQuery.categoryCode}
          onChange={handleCategoryChange}
        >
          <option value="">Todas las categorías</option>
          {categories.map((category) => (
            <option key={category.code} value={category.code}>
              {category.name}
            </option>
          ))}
        </select>
      </div>
      <div className="sm:w-56">
        <label htmlFor={SUBCATEGORY_ID} className={FIELD_LABEL}>
          SubCategoría
        </label>
        <select
          id={SUBCATEGORY_ID}
          className={`mt-1 ${FIELD_CONTROL}`}
          value={optimisticQuery.subCategoryCode}
          onChange={(event) => navigate({ subCategoryCode: event.target.value })}
          disabled={!optimisticQuery.categoryCode || loadingSubcategories}
          aria-invalid={Boolean(loadError)}
          aria-describedby={loadError ? SUBCATEGORY_ERROR_ID : undefined}
        >
          <option value="">
            {loadingSubcategories ? 'Cargando subcategorías…' : 'Todas las subcategorías'}
          </option>
          {subcategoryOptions?.map((subcategory) => (
            <option key={subcategory.code} value={subcategory.code}>
              {subcategory.code}
            </option>
          ))}
        </select>
        {loadError && (
          <p id={SUBCATEGORY_ERROR_ID} className="mt-1 text-sm text-red-700" role="alert">
            {loadError}
          </p>
        )}
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          className={BUTTON.secondary}
          onClick={clearFilters}
          disabled={!hasActiveFilters(optimisticQuery) && !searchDraft}
        >
          Limpiar filtros
        </button>
        <span className="text-sm text-gray-600" role="status">
          {isPending ? 'Actualizando…' : ''}
        </span>
      </div>
    </div>
  );
}
