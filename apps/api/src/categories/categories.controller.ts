import { Controller, Get, Param } from '@nestjs/common';
import { CategoriesService } from './categories.service';
import type { CategoryResponseDto } from './dto/category-response.dto';
import type { SubCategoryResponseDto } from './dto/subcategory-response.dto';

@Controller('categories')
export class CategoriesController {
  constructor(private readonly categories: CategoriesService) {}

  @Get()
  listCategories(): Promise<CategoryResponseDto[]> {
    return this.categories.listCategories();
  }

  @Get(':categoryCode/subcategories')
  listSubCategories(
    @Param('categoryCode') categoryCode: string,
  ): Promise<SubCategoryResponseDto[]> {
    return this.categories.listSubCategories(categoryCode);
  }
}
