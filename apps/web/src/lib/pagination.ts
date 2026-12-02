const FIRST_PAGE = 1;
const DECIMAL_RADIX = 10;

export function parsePage(value: string | string[] | undefined): number {
  const raw = Array.isArray(value) ? value[0] : value;
  const page = raw && /^\d+$/.test(raw) ? Number.parseInt(raw, DECIMAL_RADIX) : FIRST_PAGE;
  return Math.max(FIRST_PAGE, page);
}

export function countPages(total: number, pageSize: number): number {
  return Math.max(FIRST_PAGE, Math.ceil(total / pageSize));
}
