import Link from 'next/link';
import { DeleteProductButton } from '@/components/products/delete-product-button';
import { formatUtcDate } from '@/lib/format';
import { editProductPath, productPath } from '@/lib/paths';
import type { ProductResponse } from '@/lib/types';

interface ProductTableProps {
  products: ProductResponse[];
  canManage: boolean;
}

const EMPTY_DESCRIPTION = 'Sin descripción';

export function ProductTable({ products, canManage }: ProductTableProps) {
  if (products.length === 0) {
    return <p className="muted">No hay productos para mostrar.</p>;
  }

  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th scope="col">UpcDescription</th>
            <th scope="col">UpcCode</th>
            <th scope="col">Categoría</th>
            <th scope="col">SubCategoría</th>
            <th scope="col">Fecha de alta (UTC)</th>
            <th scope="col">Fecha de modificación (UTC)</th>
            <th scope="col">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id}>
              <td>{product.upcDescription ?? EMPTY_DESCRIPTION}</td>
              <td>{product.upcCode}</td>
              <td>{product.categoryCode}</td>
              <td>{product.subCategoryCode}</td>
              <td>{formatUtcDate(product.dateAdded)}</td>
              <td>{formatUtcDate(product.updatedDate)}</td>
              <td>
                <div className="row-actions">
                  <Link href={productPath(product.id)}>Ver</Link>
                  {canManage && (
                    <>
                      <Link href={editProductPath(product.id)}>Editar</Link>
                      <DeleteProductButton
                        productId={product.id}
                        productLabel={product.upcCode}
                        compact
                      />
                    </>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
