import type { Category } from './category.entity';
import type { CategoryResponseDto } from './dto/category-response.dto';
import type { SubCategoryResponseDto } from './dto/subcategory-response.dto';
import type { SubCategory } from './subcategory.entity';

export function toCategoryResponse({ code, name }: Category): CategoryResponseDto {
  return { code, name };
}

export function toSubCategoryResponse({ code, categoryCode }: SubCategory): SubCategoryResponseDto {
  return { code, categoryCode };
}
