'use client';

import { useOptimistic, useTransition, type ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import { CONTROL_BASE } from '@/components/ui/styles';
import {
  changePageSize,
  PAGE_SIZE_OPTIONS,
  parsePageSize,
  productListHref,
  type ProductListQuery,
} from '@/lib/product-list-query';

const PAGE_SIZE_ID = 'page-size';

export function PageSizeSelect({ query }: { query: ProductListQuery }) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [pageSize, setPageSize] = useOptimistic(query.pageSize);

  function handleChange(event: ChangeEvent<HTMLSelectElement>) {
    const next = changePageSize(query, parsePageSize(event.target.value));
    startTransition(() => {
      setPageSize(next.pageSize);
      router.replace(productListHref(next), { scroll: false });
    });
  }

  return (
    <div className="flex items-center gap-2">
      <label htmlFor={PAGE_SIZE_ID} className="text-sm whitespace-nowrap text-gray-700">
        Por página
      </label>
      <select
        id={PAGE_SIZE_ID}
        className={`px-2 py-1.5 ${CONTROL_BASE}`}
        value={pageSize}
        onChange={handleChange}
      >
        {PAGE_SIZE_OPTIONS.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}
