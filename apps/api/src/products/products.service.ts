import { Injectable, NotFoundException } from '@nestjs/common';
import type { ProductPageDto } from './dto/product-page.dto';
import type { ProductQueryDto } from './dto/product-query.dto';
import type { ProductResponseDto } from './dto/product-response.dto';
import { toProductResponse } from './product.mapper';
import type { Product } from './product.entity';
import { ProductsRepository } from './products.repository';

export const PRODUCT_NOT_FOUND_MESSAGE = 'El producto no existe';

@Injectable()
export class ProductsService {
  constructor(private readonly repository: ProductsRepository) {}

  async listProducts({ page, pageSize }: ProductQueryDto): Promise<ProductPageDto> {
    const { products, total } = await this.repository.findPage(page, pageSize);
    return { items: products.map(toProductResponse), page, pageSize, total };
  }

  async getProduct(id: number): Promise<ProductResponseDto> {
    return toProductResponse(await this.findExisting(id));
  }

  private async findExisting(id: number): Promise<Product> {
    const product = await this.repository.findById(id);
    if (!product) {
      throw new NotFoundException(PRODUCT_NOT_FOUND_MESSAGE);
    }
    return product;
  }
}
