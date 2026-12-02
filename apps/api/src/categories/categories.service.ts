import { Injectable, NotFoundException } from '@nestjs/common';
import { invalidField } from '../common/validation/field-errors';
import { CategoriesRepository } from './categories.repository';
import { toCategoryResponse, toSubCategoryResponse } from './category.mapper';
import type { CategoryResponseDto } from './dto/category-response.dto';
import type { SubCategoryResponseDto } from './dto/subcategory-response.dto';
import type { SubCategory } from './subcategory.entity';

export const CATEGORY_NOT_FOUND_MESSAGE = 'La categoría no existe';

@Injectable()
export class CategoriesService {
  constructor(private readonly repository: CategoriesRepository) {}

  async listCategories(): Promise<CategoryResponseDto[]> {
    return (await this.repository.findAllCategories()).map(toCategoryResponse);
  }

  async listSubCategories(categoryCode: string): Promise<SubCategoryResponseDto[]> {
    if (!(await this.repository.categoryExists(categoryCode))) {
      throw new NotFoundException(CATEGORY_NOT_FOUND_MESSAGE);
    }
    return (await this.repository.findSubCategoriesOf(categoryCode)).map(toSubCategoryResponse);
  }

  async resolveClassification(categoryCode: string, subCategoryCode: string): Promise<SubCategory> {
    if (!(await this.repository.categoryExists(categoryCode))) {
      throw invalidField('categoryCode', `La categoría ${categoryCode} no existe`);
    }
    const subCategory = await this.repository.findSubCategory(subCategoryCode);
    if (!subCategory) {
      throw invalidField('subCategoryCode', `La subcategoría ${subCategoryCode} no existe`);
    }
    if (subCategory.categoryCode !== categoryCode) {
      throw invalidField(
        'subCategoryCode',
        `La subcategoría ${subCategoryCode} no pertenece a la categoría ${categoryCode}`,
      );
    }
    return subCategory;
  }
}
