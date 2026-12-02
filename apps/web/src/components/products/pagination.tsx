import Link from 'next/link';
import { countPages } from '@/lib/pagination';
import { ROUTES } from '@/lib/paths';

interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
}

function pageHref(page: number): string {
  return `${ROUTES.products}?page=${page}`;
}

export function Pagination({ page, pageSize, total }: PaginationProps) {
  const pages = countPages(total, pageSize);
  const hasPrevious = page > 1;
  const hasNext = page < pages;

  return (
    <nav className="pagination" aria-label="Paginación">
      <span className="muted">
        Página {page} de {pages} · {total} productos
      </span>
      {hasPrevious ? (
        <Link className="button" href={pageHref(page - 1)}>
          Anterior
        </Link>
      ) : (
        <span className="button" aria-disabled="true">
          Anterior
        </span>
      )}
      {hasNext ? (
        <Link className="button" href={pageHref(page + 1)}>
          Siguiente
        </Link>
      ) : (
        <span className="button" aria-disabled="true">
          Siguiente
        </span>
      )}
    </nav>
  );
}
