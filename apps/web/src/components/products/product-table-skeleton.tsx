import {
  HEADER_CELL,
  PRODUCT_COLUMNS,
  TABLE_SCROLL_AREA,
} from '@/components/products/product-table';

const SKELETON_ROWS = 6;
const ROW_KEYS = Array.from({ length: SKELETON_ROWS }, (_, index) => index);

export function ProductTableSkeleton() {
  return (
    <div className={TABLE_SCROLL_AREA} role="status" aria-busy="true">
      <span className="sr-only">Cargando productos…</span>
      <table className="min-w-full text-sm" aria-hidden="true">
        <thead>
          <tr>
            {PRODUCT_COLUMNS.map((column) => (
              <th key={column} scope="col" className={HEADER_CELL}>
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 bg-white">
          {ROW_KEYS.map((row) => (
            <tr key={row}>
              {PRODUCT_COLUMNS.map((column) => (
                <td key={column} className="px-4 py-3">
                  <div className="h-4 animate-pulse rounded bg-gray-200 motion-reduce:animate-none" />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
