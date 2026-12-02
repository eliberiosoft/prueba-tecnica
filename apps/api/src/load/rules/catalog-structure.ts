import type { CandidateProduct } from './row-evaluation';

export interface CatalogStructure {
  categories: { code: string; name: string }[];
  subCategories: { code: string; categoryCode: string }[];
}

export function deriveCatalogStructure(products: readonly CandidateProduct[]): CatalogStructure {
  const categoryBySubCategory = new Map(
    products.map((product) => [product.subCategoryCode, product.categoryCode]),
  );
  const subCategories = [...categoryBySubCategory]
    .map(([code, categoryCode]) => ({ code, categoryCode }))
    .sort((left, right) => left.code.localeCompare(right.code));
  const categoryCodes = [...new Set(categoryBySubCategory.values())].sort();
  return {
    categories: categoryCodes.map((code) => ({ code, name: code })),
    subCategories,
  };
}
