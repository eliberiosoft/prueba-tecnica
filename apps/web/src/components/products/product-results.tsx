import { redirect } from 'next/navigation';
import { Pagination } from '@/components/products/pagination';
import { ProductTable } from '@/components/products/product-table';
import { ProductsEmptyState } from '@/components/products/products-empty-state';
import { getProductsPage } from '@/lib/api-server';
import { countPages } from '@/lib/pagination';
import {
  applyFilters,
  hasActiveFilters,
  NO_FILTERS,
  productListHref,
  type ProductListQuery,
} from '@/lib/product-list-query';

interface ProductResultsProps {
  query: ProductListQuery;
  canManage: boolean;
}

export async function ProductResults({ query, canManage }: ProductResultsProps) {
  const { items, total } = await getProductsPage(query);
  const lastPage = countPages(total, query.pageSize);
  if (total > 0 && query.page > lastPage) {
    redirect(productListHref({ ...query, page: lastPage }));
  }
  if (items.length === 0) {
    const clearFiltersHref = hasActiveFilters(query)
      ? productListHref(applyFilters(query, NO_FILTERS))
      : null;
    return <ProductsEmptyState clearFiltersHref={clearFiltersHref} />;
  }

  return (
    <>
      <ProductTable products={items} canManage={canManage} />
      <Pagination query={query} total={total} />
    </>
  );
}
