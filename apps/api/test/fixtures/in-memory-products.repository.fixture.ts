import { buildProduct } from './product.fixture';
import type { Product } from '../../src/products/product.entity';
import type { ProductsRepository } from '../../src/products/products.repository';

export class InMemoryProductsRepository implements Pick<
  ProductsRepository,
  'findPage' | 'findById' | 'upcCodeIsTaken' | 'save' | 'remove'
> {
  readonly products = new Map<number, Product>([[1, buildProduct()]]);
  private nextId = 2;

  findPage(): Promise<{ products: Product[]; total: number }> {
    return Promise.resolve({ products: [...this.products.values()], total: this.products.size });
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
