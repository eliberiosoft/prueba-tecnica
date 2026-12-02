import type { ProductResponseDto } from './product-response.dto';

export class ProductPageDto {
  items!: ProductResponseDto[];
  page!: number;
  pageSize!: number;
  total!: number;
}
