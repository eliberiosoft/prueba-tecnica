import { NotFoundException } from '@nestjs/common';
import { buildProduct } from './product.fixture';
import type { ProductsRepository } from './products.repository';
import { PRODUCT_NOT_FOUND_MESSAGE, ProductsService } from './products.service';

describe('ProductsService (consulta)', () => {
  const requestedPages: number[][] = [];
  const repository: Pick<ProductsRepository, 'findPage' | 'findById'> = {
    findPage: (page, pageSize) => {
      requestedPages.push([page, pageSize]);
      return Promise.resolve({ products: [buildProduct()], total: 109 });
    },
    findById: (id) => Promise.resolve(id === 1 ? buildProduct() : null),
  };
  const service = new ProductsService(repository as ProductsRepository);

  it('devuelve la página pedida con el total del catálogo', async () => {
    const page = await service.listProducts({ page: 2, pageSize: 20 });

    expect(requestedPages).toContainEqual([2, 20]);
    expect(page).toMatchObject({ page: 2, pageSize: 20, total: 109 });
    expect(page.items[0]).toMatchObject({ id: 1, categoryCode: 'BEB' });
  });

  it('devuelve el detalle de un producto existente', async () => {
    await expect(service.getProduct(1)).resolves.toMatchObject({ upcCode: '795106933306' });
  });

  it('responde 404 si el producto no existe', async () => {
    await expect(service.getProduct(999)).rejects.toEqual(
      new NotFoundException(PRODUCT_NOT_FOUND_MESSAGE),
    );
  });
});
