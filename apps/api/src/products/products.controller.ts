import { Controller, Get, Param, Query } from '@nestjs/common';
import type { ProductPageDto } from './dto/product-page.dto';
import { ProductQueryDto } from './dto/product-query.dto';
import type { ProductResponseDto } from './dto/product-response.dto';
import { productIdPipe } from './product-id.pipe';
import { ProductsService } from './products.service';

@Controller('products')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  listProducts(@Query() query: ProductQueryDto): Promise<ProductPageDto> {
    return this.products.listProducts(query);
  }

  @Get(':id')
  getProduct(@Param('id', productIdPipe) id: number): Promise<ProductResponseDto> {
    return this.products.getProduct(id);
  }
}
