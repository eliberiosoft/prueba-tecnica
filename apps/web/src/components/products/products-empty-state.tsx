import Link from 'next/link';
import { BUTTON } from '@/components/ui/styles';

interface ProductsEmptyStateProps {
  clearFiltersHref: string | null;
}

export function ProductsEmptyState({ clearFiltersHref }: ProductsEmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-16 text-center" role="status">
      <p className="text-base font-semibold text-gray-900">
        {clearFiltersHref
          ? 'No hay productos que coincidan con los filtros.'
          : 'No hay productos para mostrar.'}
      </p>
      {clearFiltersHref && (
        <>
          <p className="text-sm text-gray-600">Pruebe con otra búsqueda o quite los filtros.</p>
          <Link className={BUTTON.secondary} href={clearFiltersHref} scroll={false}>
            Limpiar filtros
          </Link>
        </>
      )}
    </div>
  );
}
