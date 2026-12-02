import Link from 'next/link';
import { DeleteProductButton } from '@/components/products/delete-product-button';
import { ProductDetail } from '@/components/products/product-detail';
import { ProductNotFound } from '@/components/products/product-not-found';
import { findProduct } from '@/lib/api-server';
import { editProductPath, ROUTES } from '@/lib/paths';
import { requireSession } from '@/lib/server-session';
import { canManageProducts } from '@/lib/session';

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

const DELETED_REDIRECT = `${ROUTES.products}?aviso=eliminado`;

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params;
  const session = await requireSession();
  const product = await findProduct(id);
  if (!product) {
    return <ProductNotFound />;
  }

  return (
    <main>
      <div className="page-header">
        <h1>Detalle del producto</h1>
        <div className="actions">
          <Link className="button" href={ROUTES.products}>
            Volver al listado
          </Link>
          {canManageProducts(session.role) && (
            <>
              <Link className="button" href={editProductPath(product.id)}>
                Editar
              </Link>
              <DeleteProductButton
                productId={product.id}
                productLabel={product.upcCode}
                redirectTo={DELETED_REDIRECT}
              />
            </>
          )}
        </div>
      </div>
      <ProductDetail product={product} />
    </main>
  );
}
