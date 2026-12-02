import type { Product } from '../../src/products/product.entity';
import type {
  ProductFilters,
  ProductSlice,
  ProductsRepository,
} from '../../src/products/products.repository';
import { buildProduct } from './product.fixture';

export class InMemoryProductsRepository implements Pick<
  ProductsRepository,
  'findPage' | 'findById' | 'upcCodeIsTaken' | 'save' | 'remove'
> {
  readonly products = new Map<number, Product>([[1, buildProduct()]]);
  private nextId = 2;

  findPage(filters: ProductFilters, page: number, pageSize: number): Promise<ProductSlice> {
    const matching = [...this.products.values()]
      .filter((product) => matches(product, filters))
      .sort(newestFirst);
    const start = (page - 1) * pageSize;
    return Promise.resolve({
      products: matching.slice(start, start + pageSize),
      total: matching.length,
    });
  }

  findById(id: number): Promise<Product | null> {
    return Promise.resolve(this.products.get(id) ?? null);
  }

  upcCodeIsTaken(upcCode: string, exceptProductId?: number): Promise<boolean> {
    return Promise.resolve(
      [...this.products.values()].some(
        (product) => product.upcCode === upcCode && product.id !== exceptProductId,
      ),
    );
  }

  remove(product: Product): Promise<void> {
    this.products.delete(product.id);
    return Promise.resolve();
  }

  save(product: Product): Promise<Product> {
    product.id ??= this.nextId++;
    this.products.set(product.id, product);
    return Promise.resolve(product);
  }
}

function matches(
  product: Product,
  { search, categoryCode, subCategoryCode }: ProductFilters,
): boolean {
  const text = search?.toLowerCase();
  return (
    (!categoryCode || product.subCategory.categoryCode === categoryCode) &&
    (!subCategoryCode || product.subCategoryCode === subCategoryCode) &&
    (!text ||
      [product.upcDescription, product.upcCode].some((value) =>
        value?.toLowerCase().includes(text),
      ))
  );
}

function newestFirst(left: Product, right: Product): number {
  return right.updatedDate.getTime() - left.updatedDate.getTime() || right.id - left.id;
}
