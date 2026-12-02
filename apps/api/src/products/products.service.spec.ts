import { ConflictException, NotFoundException } from '@nestjs/common';
import type { JwtPayload } from '../auth/jwt-payload';
import type { CategoriesService } from '../categories/categories.service';
import { SubCategory } from '../categories/subcategory.entity';
import { invalidField } from '../common/validation/field-errors';
import { Role } from '../users/role.enum';
import type { ProductInputDto } from './dto/product-input.dto';
import { buildProduct } from './product.fixture';
import type { Product } from './product.entity';
import type { ProductsRepository } from './products.repository';
import { PRODUCT_NOT_FOUND_MESSAGE, ProductsService } from './products.service';

const NOW = new Date('2026-12-01T20:00:00.000Z');
const admin: JwtPayload = { sub: 1, username: 'admin@prueba.local', role: Role.Admin };
const input: ProductInputDto = {
  upcCode: '123456789012',
  upcDescription: 'Agua Saborizada 600ml',
  categoryCode: 'BEB',
  subCategoryCode: 'BEB-AGU',
};

class FakeProductsRepository implements Pick<
  ProductsRepository,
  'findPage' | 'findById' | 'upcCodeIsTaken' | 'save'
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

  save(product: Product): Promise<Product> {
    product.id ??= this.nextId++;
    this.products.set(product.id, product);
    return Promise.resolve(product);
  }
}

const categories: Pick<CategoriesService, 'resolveClassification'> = {
  resolveClassification: (categoryCode, subCategoryCode) =>
    subCategoryCode.startsWith(`${categoryCode}-`)
      ? Promise.resolve(Object.assign(new SubCategory(), { code: subCategoryCode, categoryCode }))
      : Promise.reject(invalidField('subCategoryCode', 'no pertenece')),
};

describe('ProductsService', () => {
  let repository: FakeProductsRepository;
  let service: ProductsService;

  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(NOW);
    repository = new FakeProductsRepository();
    service = new ProductsService(
      repository as unknown as ProductsRepository,
      categories as CategoriesService,
    );
  });

  afterEach(() => jest.useRealTimers());

  describe('consulta', () => {
    it('devuelve la página pedida con el total', async () => {
      await expect(service.listProducts({ page: 1, pageSize: 20 })).resolves.toMatchObject({
        page: 1,
        pageSize: 20,
        total: 1,
      });
    });

    it('responde 404 si el producto no existe', async () => {
      await expect(service.getProduct(999)).rejects.toEqual(
        new NotFoundException(PRODUCT_NOT_FOUND_MESSAGE),
      );
    });
  });

  describe('crear', () => {
    it('asigna la auditoría con la hora UTC y el usuario del token', async () => {
      await expect(service.createProduct(input, admin)).resolves.toMatchObject({
        id: 2,
        upcCode: '123456789012',
        categoryCode: 'BEB',
        subCategoryCode: 'BEB-AGU',
        sourceId: null,
        dateAdded: '2026-12-01T20:00:00Z',
        updatedDate: '2026-12-01T20:00:00Z',
        addedBy: 'admin@prueba.local',
        modifiedBy: 'admin@prueba.local',
      });
    });

    it('guarda una descripción vacía como nula', async () => {
      const created = await service.createProduct({ ...input, upcDescription: '' }, admin);

      expect(created.upcDescription).toBeNull();
    });

    it('responde 409 si el UPC ya existe', async () => {
      await expect(
        service.createProduct({ ...input, upcCode: '795106933306' }, admin),
      ).rejects.toEqual(new ConflictException('El código UPC ya existe'));
    });

    it('responde 400 si la subcategoría no pertenece a la categoría', async () => {
      await expect(
        service.createProduct({ ...input, subCategoryCode: 'LAC-LEC' }, admin),
      ).rejects.toMatchObject({ status: 400 });
    });
  });

  describe('editar', () => {
    it('actualiza la modificación y conserva el alta original', async () => {
      const updated = await service.updateProduct(1, input, admin);

      expect(updated).toMatchObject({
        id: 1,
        upcCode: '123456789012',
        dateAdded: '2025-11-26T17:03:38Z',
        addedBy: 'dhernandez',
        updatedDate: '2026-12-01T20:00:00Z',
        modifiedBy: 'admin@prueba.local',
      });
    });

    it('permite conservar su propio UPC', async () => {
      await expect(
        service.updateProduct(1, { ...input, upcCode: '795106933306' }, admin),
      ).resolves.toMatchObject({ upcCode: '795106933306' });
    });

    it('responde 409 si toma el UPC de otro producto', async () => {
      await service.createProduct(input, admin);

      await expect(service.updateProduct(1, input, admin)).rejects.toEqual(
        new ConflictException('El código UPC ya existe'),
      );
    });

    it('responde 404 si el producto no existe', async () => {
      await expect(service.updateProduct(999, input, admin)).rejects.toEqual(
        new NotFoundException(PRODUCT_NOT_FOUND_MESSAGE),
      );
    });
  });
});
