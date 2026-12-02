import Link from 'next/link';
import { DeleteProductButton } from '@/components/products/delete-product-button';
import { ProductDetail } from '@/components/products/product-detail';
import { ProductNotFound } from '@/components/products/product-not-found';
import { BUTTON, PAGE_CONTAINER, PAGE_HEADER, PAGE_TITLE } from '@/components/ui/styles';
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
    <main className={PAGE_CONTAINER}>
      <div className={PAGE_HEADER}>
        <h1 className={PAGE_TITLE}>Detalle del producto</h1>
        <div className="flex flex-wrap items-center gap-2">
          <Link className={BUTTON.secondary} href={ROUTES.products}>
            Volver al listado
          </Link>
          {canManageProducts(session.role) && (
            <>
              <Link className={BUTTON.secondary} href={editProductPath(product.id)}>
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
