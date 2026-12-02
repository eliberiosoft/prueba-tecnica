import { BadRequestException, NotFoundException } from '@nestjs/common';
import type { CategoriesRepository } from './categories.repository';
import { CATEGORY_NOT_FOUND_MESSAGE, CategoriesService } from './categories.service';
import { Category } from './category.entity';
import { SubCategory } from './subcategory.entity';

const categories = [Object.assign(new Category(), { code: 'BEB', name: 'BEB' })];
const subCategories = [
  Object.assign(new SubCategory(), { code: 'BEB-AGU', categoryCode: 'BEB' }),
  Object.assign(new SubCategory(), { code: 'BEB-ENE', categoryCode: 'BEB' }),
];

const repository: Pick<
  CategoriesRepository,
  'findAllCategories' | 'categoryExists' | 'findSubCategory' | 'findSubCategoriesOf'
> = {
  findAllCategories: () => Promise.resolve(categories),
  categoryExists: (code) => Promise.resolve(categories.some((category) => category.code === code)),
  findSubCategory: (code) =>
    Promise.resolve(subCategories.find((subCategory) => subCategory.code === code) ?? null),
  findSubCategoriesOf: (code) =>
    Promise.resolve(subCategories.filter((subCategory) => subCategory.categoryCode === code)),
};

describe('CategoriesService', () => {
  const service = new CategoriesService(repository as CategoriesRepository);

  it('lista las categorías como DTO, sin las relaciones de la entidad', async () => {
    await expect(service.listCategories()).resolves.toEqual([{ code: 'BEB', name: 'BEB' }]);
  });

  it('lista las subcategorías de una categoría', async () => {
    await expect(service.listSubCategories('BEB')).resolves.toEqual([
      { code: 'BEB-AGU', categoryCode: 'BEB' },
      { code: 'BEB-ENE', categoryCode: 'BEB' },
    ]);
  });

  it('responde 404 si la categoría no existe', async () => {
    await expect(service.listSubCategories('XXX')).rejects.toEqual(
      new NotFoundException(CATEGORY_NOT_FOUND_MESSAGE),
    );
  });

  describe('resolveClassification', () => {
    async function rejectionOf(categoryCode: string, subCategoryCode: string): Promise<unknown> {
      const error: unknown = await service
        .resolveClassification(categoryCode, subCategoryCode)
        .catch((caught: unknown) => caught);
      expect(error).toBeInstanceOf(BadRequestException);
      return (error as BadRequestException).getResponse();
    }

    it('devuelve la subcategoría cuando pertenece a la categoría', async () => {
      await expect(service.resolveClassification('BEB', 'BEB-ENE')).resolves.toMatchObject({
        code: 'BEB-ENE',
      });
    });

    it('responde 400 en categoryCode si la categoría no existe', async () => {
      await expect(rejectionOf('XXX', 'BEB-ENE')).resolves.toMatchObject({
        errors: [{ field: 'categoryCode', message: 'La categoría XXX no existe' }],
      });
    });

    it('responde 400 en subCategoryCode si la subcategoría no existe', async () => {
      await expect(rejectionOf('BEB', 'BEB-XXX')).resolves.toMatchObject({
        errors: [{ field: 'subCategoryCode', message: 'La subcategoría BEB-XXX no existe' }],
      });
    });

    it('responde 400 si la subcategoría es de otra categoría', async () => {
      categories.push(Object.assign(new Category(), { code: 'LAC', name: 'LAC' }));

      await expect(rejectionOf('LAC', 'BEB-ENE')).resolves.toMatchObject({
        errors: [
          {
            field: 'subCategoryCode',
            message: 'La subcategoría BEB-ENE no pertenece a la categoría LAC',
          },
        ],
      });
    });
  });
});
