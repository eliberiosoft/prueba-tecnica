import { NotFoundException } from '@nestjs/common';
import { InMemoryProductsRepository } from '../../test/fixtures/in-memory-products.repository.fixture';
import { buildProduct } from '../../test/fixtures/product.fixture';
import type { JwtPayload } from '../auth/jwt-payload';
import type { CategoriesService } from '../categories/categories.service';
import { SubCategory } from '../categories/subcategory.entity';
import { invalidField } from '../common/validation/field-errors';
import { Role } from '../users/role.enum';
import type { ProductInputDto } from './dto/product-input.dto';
import type { ProductQueryDto } from './dto/product-query.dto';
import { UpcAlreadyExistsError } from './errors/upc-already-exists.error';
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

const categories: Pick<CategoriesService, 'resolveClassification'> = {
  resolveClassification: (categoryCode, subCategoryCode) =>
    subCategoryCode.startsWith(`${categoryCode}-`)
      ? Promise.resolve(Object.assign(new SubCategory(), { code: subCategoryCode, categoryCode }))
      : Promise.reject(invalidField('subCategoryCode', 'no pertenece')),
};

describe('ProductsService', () => {
  let repository: InMemoryProductsRepository;
  let service: ProductsService;

  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(NOW);
    repository = new InMemoryProductsRepository();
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

    describe('filtros', () => {
      const page = { page: 1, pageSize: 20 };

      beforeEach(() => {
        const lacteos = Object.assign(new SubCategory(), { code: 'LAC-LEC', categoryCode: 'LAC' });
        repository.products.set(
          2,
          buildProduct({
            id: 2,
            upcCode: '750100000002',
            upcDescription: 'Leche Entera 1L',
            subCategoryCode: lacteos.code,
            subCategory: lacteos,
          }),
        );
        repository.products.set(
          3,
          buildProduct({ id: 3, upcCode: '750100000003', upcDescription: 'Agua 50% más' }),
        );
      });

      const upcsOf = async (query: Partial<ProductQueryDto>): Promise<string[]> =>
        (await service.listProducts({ ...page, ...query })).items.map((item) => item.upcCode);

      it('busca en la descripción sin distinguir mayúsculas', async () => {
        await expect(upcsOf({ search: 'leche' })).resolves.toEqual(['750100000002']);
      });

      it('busca por parte del código UPC', async () => {
        await expect(upcsOf({ search: '0693' })).resolves.toEqual(['795106933306']);
      });

      it('trata el % de la búsqueda como un carácter literal', async () => {
        await expect(upcsOf({ search: '%' })).resolves.toEqual(['750100000003']);
      });

      it('filtra por categoría y por subcategoría', async () => {
        await expect(upcsOf({ categoryCode: 'BEB' })).resolves.toEqual([
          '750100000003',
          '795106933306',
        ]);
        await expect(upcsOf({ subCategoryCode: 'LAC-LEC' })).resolves.toEqual(['750100000002']);
      });

      it('calcula el total con los filtros antes de paginar', async () => {
        await expect(
          service.listProducts({ page: 2, pageSize: 1, categoryCode: 'BEB' }),
        ).resolves.toMatchObject({
          items: [expect.objectContaining({ upcCode: '795106933306' })],
          page: 2,
          pageSize: 1,
          total: 2,
        });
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
      ).rejects.toBeInstanceOf(UpcAlreadyExistsError);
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

      await expect(service.updateProduct(1, input, admin)).rejects.toBeInstanceOf(
        UpcAlreadyExistsError,
      );
    });

    it('responde 404 si el producto no existe', async () => {
      await expect(service.updateProduct(999, input, admin)).rejects.toEqual(
        new NotFoundException(PRODUCT_NOT_FOUND_MESSAGE),
      );
    });
  });

  describe('eliminar', () => {
    it('elimina un producto existente', async () => {
      await service.deleteProduct(1);

      expect(repository.products.has(1)).toBe(false);
    });

    it('responde 404 si el producto no existe', async () => {
      await expect(service.deleteProduct(999)).rejects.toEqual(
        new NotFoundException(PRODUCT_NOT_FOUND_MESSAGE),
      );
    });
  });
});
