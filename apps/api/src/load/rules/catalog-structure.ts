import type { CandidateProduct } from './row-evaluation';
import { categoryOfSubCategory } from './row-rules';

export interface CatalogStructure {
  categoryCodes: string[];
  subCategories: { code: string; categoryCode: string }[];
}

export function deriveCatalogStructure(products: readonly CandidateProduct[]): CatalogStructure {
  const subCategoryCodes = [...new Set(products.map((product) => product.subCategoryCode))].sort();
  const subCategories = subCategoryCodes.map((code) => ({
    code,
    categoryCode: categoryOfSubCategory(code),
  }));
  const categoryCodes = [...new Set(subCategories.map((sub) => sub.categoryCode))].sort();
  return { categoryCodes, subCategories };
}
