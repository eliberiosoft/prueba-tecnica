import { Suspense } from 'react';
import Link from 'next/link';
import { ActionNotice } from '@/components/products/action-notice';
import { ProductFilters } from '@/components/products/product-filters';
import { ProductResults } from '@/components/products/product-results';
import { ProductTableSkeleton } from '@/components/products/product-table-skeleton';
import { BUTTON } from '@/components/ui/styles';
import { getCategories, getSubcategories } from '@/lib/api-server';
import { ROUTES } from '@/lib/paths';
import {
  parseProductListQuery,
  productListHref,
  type RawSearchParams,
} from '@/lib/product-list-query';
import { requireSession } from '@/lib/server-session';
import { canManageProducts } from '@/lib/session';

interface ProductsPageProps {
  searchParams: Promise<RawSearchParams>;
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams;
  const session = await requireSession();
  const canManage = canManageProducts(session.role);
  const query = parseProductListQuery(params);
  const categories = await getCategories();
  const knownCategory = categories.some((category) => category.code === query.categoryCode);
  const subcategories = knownCategory ? await getSubcategories(query.categoryCode) : [];

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900">Productos</h1>
        {canManage && (
          <Link className={BUTTON.primary} href={ROUTES.newProduct}>
            Nuevo producto
          </Link>
        )}
      </div>
      <ActionNotice notice={typeof params.aviso === 'string' ? params.aviso : undefined} />
      <section
        className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-xs"
        aria-label="Listado de productos"
      >
        <ProductFilters query={query} categories={categories} subcategories={subcategories} />
        <Suspense key={productListHref(query)} fallback={<ProductTableSkeleton />}>
          <ProductResults query={query} canManage={canManage} />
        </Suspense>
      </section>
    </main>
  );
}
