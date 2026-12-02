import { NotFoundException } from '@nestjs/common';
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
  'findAllCategories' | 'categoryExists' | 'findSubCategoriesOf'
> = {
  findAllCategories: () => Promise.resolve(categories),
  categoryExists: (code) => Promise.resolve(categories.some((category) => category.code === code)),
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
});
