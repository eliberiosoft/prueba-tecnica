import { FIRST_PAGE, parsePage } from './pagination';
import { ROUTES } from './paths';

export const PAGE_SIZE_OPTIONS = [10, 20, 50] as const;
export type PageSize = (typeof PAGE_SIZE_OPTIONS)[number];
export const DEFAULT_PAGE_SIZE: PageSize = 20;
export const SEARCH_MAX_LENGTH = 100;

export interface ProductListFilters {
  search: string;
  categoryCode: string;
  subCategoryCode: string;
}

export interface ProductListQuery extends ProductListFilters {
  page: number;
  pageSize: PageSize;
}

type RawParam = string | string[] | undefined;
export type RawSearchParams = Record<string, RawParam>;

export const NO_FILTERS: ProductListFilters = { search: '', categoryCode: '', subCategoryCode: '' };

const DIGITS_ONLY = /^\d+$/;

function firstValue(value: RawParam): string {
  return (Array.isArray(value) ? value[0] : value) ?? '';
}

function normalizeSearch(value: string): string {
  return value.trim().slice(0, SEARCH_MAX_LENGTH);
}

function normalizeCode(value: string): string {
  return value.trim().toUpperCase();
}

function isPageSize(value: number): value is PageSize {
  return (PAGE_SIZE_OPTIONS as readonly number[]).includes(value);
}

export function parsePageSize(value: RawParam): PageSize {
  const raw = firstValue(value);
  const size = DIGITS_ONLY.test(raw) ? Number(raw) : Number.NaN;
  return isPageSize(size) ? size : DEFAULT_PAGE_SIZE;
}

function normalizeFilters({
  search,
  categoryCode,
  subCategoryCode,
}: ProductListFilters): ProductListFilters {
  const category = normalizeCode(categoryCode);
  return {
    search: normalizeSearch(search),
    categoryCode: category,
    subCategoryCode: category ? normalizeCode(subCategoryCode) : '',
  };
}

export function parseProductListQuery(params: RawSearchParams): ProductListQuery {
  return {
    ...normalizeFilters({
      search: firstValue(params.search),
      categoryCode: firstValue(params.categoryCode),
      subCategoryCode: firstValue(params.subCategoryCode),
    }),
    page: parsePage(params.page),
    pageSize: parsePageSize(params.pageSize),
  };
}

export function withoutUnknownCategory(
  query: ProductListQuery,
  knownCategoryCodes: readonly string[],
): ProductListQuery | null {
  if (!query.categoryCode || knownCategoryCodes.includes(query.categoryCode)) {
    return null;
  }
  return { ...query, categoryCode: '', subCategoryCode: '' };
}

export function hasActiveFilters({
  search,
  categoryCode,
  subCategoryCode,
}: ProductListFilters): boolean {
  return Boolean(search || categoryCode || subCategoryCode);
}

export function applyFilters(
  query: ProductListQuery,
  changes: Partial<ProductListFilters>,
): ProductListQuery {
  const categoryChanged =
    changes.categoryCode !== undefined && changes.categoryCode !== query.categoryCode;
  const merged = { ...query, ...changes };
  return {
    ...merged,
    ...normalizeFilters({
      ...merged,
      subCategoryCode: categoryChanged ? '' : merged.subCategoryCode,
    }),
    page: FIRST_PAGE,
  };
}

export function changePageSize(query: ProductListQuery, pageSize: PageSize): ProductListQuery {
  return { ...query, pageSize, page: FIRST_PAGE };
}

function appendFilters(params: URLSearchParams, filters: ProductListFilters): URLSearchParams {
  const entries: [keyof ProductListFilters, string][] = [
    ['search', filters.search],
    ['categoryCode', filters.categoryCode],
    ['subCategoryCode', filters.subCategoryCode],
  ];
  for (const [name, value] of entries) {
    if (value) {
      params.set(name, value);
    }
  }
  return params;
}

export function productListHref(query: ProductListQuery): string {
  const params = appendFilters(new URLSearchParams(), query);
  if (query.page !== FIRST_PAGE) {
    params.set('page', String(query.page));
  }
  if (query.pageSize !== DEFAULT_PAGE_SIZE) {
    params.set('pageSize', String(query.pageSize));
  }
  const search = params.toString();
  return search ? `${ROUTES.products}?${search}` : ROUTES.products;
}

export function productApiSearchParams(query: ProductListQuery): URLSearchParams {
  return appendFilters(
    new URLSearchParams({ page: String(query.page), pageSize: String(query.pageSize) }),
    query,
  );
}
