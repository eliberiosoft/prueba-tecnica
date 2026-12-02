import Link from 'next/link';
import { DeleteProductButton } from '@/components/products/delete-product-button';
import { ACTION_LINK } from '@/components/ui/styles';
import { formatUtcDate } from '@/lib/format';
import { editProductPath, productPath } from '@/lib/paths';
import type { ProductResponse } from '@/lib/types';

interface ProductTableProps {
  products: ProductResponse[];
  canManage: boolean;
}

const EMPTY_DESCRIPTION = 'Sin descripción';

export const PRODUCT_COLUMNS = [
  'UpcDescription',
  'UpcCode',
  'Categoría',
  'SubCategoría',
  'Fecha de alta (UTC)',
  'Fecha de modificación (UTC)',
  'Acciones',
] as const;

export const TABLE_SCROLL_AREA = 'max-h-[70vh] overflow-auto';
export const HEADER_CELL =
  'sticky top-0 z-10 border-b border-gray-200 bg-gray-50 px-4 py-3 text-left text-sm font-semibold whitespace-nowrap text-gray-900';
const BODY_CELL = 'px-4 py-3 whitespace-nowrap text-gray-700';

function ProductRow({ product, canManage }: { product: ProductResponse; canManage: boolean }) {
  return (
    <tr className="transition-colors hover:bg-gray-50">
      <td className={`${BODY_CELL} font-medium text-gray-900`}>
        {product.upcDescription ?? <span className="text-gray-500">{EMPTY_DESCRIPTION}</span>}
      </td>
      <td className={`${BODY_CELL} font-mono`}>{product.upcCode}</td>
      <td className={BODY_CELL}>{product.categoryCode}</td>
      <td className={BODY_CELL}>{product.subCategoryCode}</td>
      <td className={BODY_CELL}>{formatUtcDate(product.dateAdded)}</td>
      <td className={BODY_CELL}>{formatUtcDate(product.updatedDate)}</td>
      <td className={BODY_CELL}>
        <div className="flex items-baseline gap-4">
          <Link className={ACTION_LINK.default} href={productPath(product.id)}>
            Ver
          </Link>
          {canManage && (
            <>
              <Link className={ACTION_LINK.default} href={editProductPath(product.id)}>
                Editar
              </Link>
              <DeleteProductButton productId={product.id} productLabel={product.upcCode} compact />
            </>
          )}
        </div>
      </td>
    </tr>
  );
}

export function ProductTable({ products, canManage }: ProductTableProps) {
  return (
    <div className={TABLE_SCROLL_AREA}>
      <table className="min-w-full text-sm tabular-nums">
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
          {products.map((product) => (
            <ProductRow key={product.id} product={product} canManage={canManage} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
