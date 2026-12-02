import { formatUtcDate } from '../common/dates/utc-date';
import type { ProductResponseDto } from './dto/product-response.dto';
import type { Product } from './product.entity';

export function toProductResponse(product: Product): ProductResponseDto {
  return {
    id: product.id,
    upcCode: product.upcCode,
    upcDescription: product.upcDescription,
    categoryCode: product.subCategory.categoryCode,
    subCategoryCode: product.subCategoryCode,
    sourceId: product.sourceId,
    dateAdded: formatUtcDate(product.dateAdded),
    updatedDate: formatUtcDate(product.updatedDate),
    addedBy: product.addedBy,
    modifiedBy: product.modifiedBy,
  };
}
