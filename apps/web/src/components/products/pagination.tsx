import Link from 'next/link';
import { PageSizeSelect } from '@/components/products/page-size-select';
import { BUTTON } from '@/components/ui/styles';
import { countPages, pageRange } from '@/lib/pagination';
import { productListHref, type ProductListQuery } from '@/lib/product-list-query';

interface PaginationProps {
  query: ProductListQuery;
  total: number;
}

interface PageLinkProps {
  query: ProductListQuery;
  page: number;
  enabled: boolean;
  label: string;
}

function PageLink({ query, page, enabled, label }: PageLinkProps) {
  if (!enabled) {
    return (
      <span className={BUTTON.secondary} aria-disabled="true">
        {label}
      </span>
    );
  }
  return (
    <Link className={BUTTON.secondary} href={productListHref({ ...query, page })} scroll={false}>
      {label}
    </Link>
  );
}

export function Pagination({ query, total }: PaginationProps) {
  const { page, pageSize } = query;
  const pages = countPages(total, pageSize);
  const { first, last } = pageRange(page, pageSize, total);

  return (
    <nav
      className="flex flex-col gap-3 border-t border-gray-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
      aria-label="Paginación"
    >
      <p className="text-sm text-gray-700 tabular-nums">
        Mostrando <span className="font-semibold">{first}</span>–
        <span className="font-semibold">{last}</span> de{' '}
        <span className="font-semibold">{total}</span> productos
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <PageSizeSelect query={query} />
        <span className="text-sm text-gray-600 tabular-nums">
          Página {page} de {pages}
        </span>
        <div className="flex gap-2">
          <PageLink query={query} page={page - 1} enabled={page > 1} label="Anterior" />
          <PageLink query={query} page={page + 1} enabled={page < pages} label="Siguiente" />
        </div>
      </div>
    </nav>
  );
}
