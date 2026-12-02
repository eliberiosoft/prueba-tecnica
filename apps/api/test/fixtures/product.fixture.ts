import { SubCategory } from '../../src/categories/subcategory.entity';
import { Product } from '../../src/products/product.entity';

export function buildProduct(overrides: Partial<Product> = {}): Product {
  const subCategory = Object.assign(new SubCategory(), { code: 'BEB-ENE', categoryCode: 'BEB' });
  return Object.assign(new Product(), {
    id: 1,
    upcCode: '795106933306',
    upcDescription: 'Bebida Energizante Sin Azúcar 473ml Pack 6',
    subCategoryCode: subCategory.code,
    subCategory,
    sourceId: 1,
    dateAdded: new Date('2025-11-26T17:03:38.000Z'),
    updatedDate: new Date('2025-11-30T17:03:38.512Z'),
    addedBy: 'dhernandez',
    modifiedBy: 'kmartinez',
    ...overrides,
  });
}
