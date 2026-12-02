export const FIRST_PAGE = 1;
const DECIMAL_RADIX = 10;
const API_MAX_PAGE_SIZE = 100;
export const MAX_PAGE = Math.floor(Number.MAX_SAFE_INTEGER / API_MAX_PAGE_SIZE);

export interface PageRange {
  first: number;
  last: number;
}

export function parsePage(value: string | string[] | undefined): number {
  const raw = Array.isArray(value) ? value[0] : value;
  const page = raw && /^\d+$/.test(raw) ? Number.parseInt(raw, DECIMAL_RADIX) : FIRST_PAGE;
  return Math.min(MAX_PAGE, Math.max(FIRST_PAGE, page));
}

export function countPages(total: number, pageSize: number): number {
  return Math.max(FIRST_PAGE, Math.ceil(total / pageSize));
}

export function pageRange(page: number, pageSize: number, total: number): PageRange {
  if (total === 0) {
    return { first: 0, last: 0 };
  }
  const first = (page - FIRST_PAGE) * pageSize + 1;
  return { first, last: Math.min(page * pageSize, total) };
}
