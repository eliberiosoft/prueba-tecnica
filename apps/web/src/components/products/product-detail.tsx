import { formatUtcDate } from '@/lib/format';
import type { ProductResponse } from '@/lib/types';

const EMPTY_VALUE = '—';

function detailRows(product: ProductResponse): [string, string][] {
  return [
    ['Id', String(product.id)],
    ['UpcCode', product.upcCode],
    ['UpcDescription', product.upcDescription ?? EMPTY_VALUE],
    ['Categoría', product.categoryCode],
    ['SubCategoría', product.subCategoryCode],
    ['Id de origen', product.sourceId === null ? EMPTY_VALUE : String(product.sourceId)],
    ['Fecha de alta (UTC)', formatUtcDate(product.dateAdded)],
    ['Fecha de modificación (UTC)', formatUtcDate(product.updatedDate)],
    ['Creado por', product.addedBy],
    ['Modificado por', product.modifiedBy],
  ];
}

export function ProductDetail({ product }: { product: ProductResponse }) {
  return (
    <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-xs">
      <dl className="divide-y divide-gray-200">
        {detailRows(product).map(([label, value]) => (
          <div key={label} className="grid gap-1 px-4 py-3 sm:grid-cols-3 sm:gap-4 sm:px-6">
            <dt className="text-sm font-medium text-gray-600">{label}</dt>
            <dd className="text-sm break-words text-gray-900 tabular-nums sm:col-span-2">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
