import Link from 'next/link';
import { ActionNotice } from '@/components/products/action-notice';
import { Pagination } from '@/components/products/pagination';
import { ProductTable } from '@/components/products/product-table';
import { getProductsPage } from '@/lib/api-server';
import { parsePage } from '@/lib/pagination';
import { ROUTES } from '@/lib/paths';
import { requireSession } from '@/lib/server-session';
import { canManageProducts } from '@/lib/session';

interface ProductsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const { page, aviso } = await searchParams;
  const session = await requireSession();
  const canManage = canManageProducts(session.role);
  const productPage = await getProductsPage(parsePage(page));

  return (
    <main>
      <div className="page-header">
        <h1>Productos</h1>
        {canManage && (
          <Link className="button button-primary" href={ROUTES.newProduct}>
            Nuevo producto
          </Link>
        )}
      </div>
      <ActionNotice notice={typeof aviso === 'string' ? aviso : undefined} />
      <ProductTable products={productPage.items} canManage={canManage} />
      <Pagination
        page={productPage.page}
        pageSize={productPage.pageSize}
        total={productPage.total}
      />
    </main>
  );
}
