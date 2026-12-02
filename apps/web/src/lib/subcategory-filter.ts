import type { ProductListQuery } from './product-list-query';
import type { Subcategory } from './types';

export interface LoadedSubcategories {
  categoryCode: string;
  items: Subcategory[];
}

export function visibleSubcategories(
  categoryCode: string,
  loaded: LoadedSubcategories | null,
  serverQuery: ProductListQuery,
  serverSubcategories: Subcategory[],
): Subcategory[] | null {
  if (!categoryCode) {
    return [];
  }
  if (loaded?.categoryCode === categoryCode) {
    return loaded.items;
  }
  return serverQuery.categoryCode === categoryCode ? serverSubcategories : null;
}

export function visibleLoadError(
  options: Subcategory[] | null,
  loadError: string | null,
): string | null {
  return options === null ? loadError : null;
}
