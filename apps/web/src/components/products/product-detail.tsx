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
    <dl className="detail">
      {detailRows(product).map(([label, value]) => (
        <div key={label} className="detail-row">
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
