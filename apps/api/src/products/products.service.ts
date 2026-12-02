import { Injectable, NotFoundException } from '@nestjs/common';
import type { JwtPayload } from '../auth/jwt-payload';
import { CategoriesService } from '../categories/categories.service';
import type { ProductInputDto } from './dto/product-input.dto';
import type { ProductPageDto } from './dto/product-page.dto';
import type { ProductQueryDto } from './dto/product-query.dto';
import type { ProductResponseDto } from './dto/product-response.dto';
import { UpcAlreadyExistsError } from './errors/upc-already-exists.error';
import { toProductResponse } from './product.mapper';
import { Product } from './product.entity';
import { ProductsRepository } from './products.repository';

export const PRODUCT_NOT_FOUND_MESSAGE = 'El producto no existe';

@Injectable()
export class ProductsService {
  constructor(
    private readonly repository: ProductsRepository,
    private readonly categories: CategoriesService,
  ) {}

  async listProducts({
    page,
    pageSize,
    search,
    categoryCode,
    subCategoryCode,
  }: ProductQueryDto): Promise<ProductPageDto> {
    const { products, total } = await this.repository.findPage(
      { search, categoryCode, subCategoryCode },
      page,
      pageSize,
    );
    return { items: products.map(toProductResponse), page, pageSize, total };
  }

  async getProduct(id: number): Promise<ProductResponseDto> {
    return toProductResponse(await this.findExisting(id));
  }

  async createProduct(input: ProductInputDto, user: JwtPayload): Promise<ProductResponseDto> {
    const now = new Date();
    const product = Object.assign(new Product(), {
      sourceId: null,
      dateAdded: now,
      addedBy: user.username,
    });
    return this.saveWithInput(product, input, user, now);
  }

  async updateProduct(
    id: number,
    input: ProductInputDto,
    user: JwtPayload,
  ): Promise<ProductResponseDto> {
    return this.saveWithInput(await this.findExisting(id), input, user, new Date());
  }

  async deleteProduct(id: number): Promise<void> {
    await this.repository.remove(await this.findExisting(id));
  }

  private async saveWithInput(
    product: Product,
    input: ProductInputDto,
    user: JwtPayload,
    now: Date,
  ): Promise<ProductResponseDto> {
    const subCategory = await this.categories.resolveClassification(
      input.categoryCode,
      input.subCategoryCode,
    );
    if (await this.repository.upcCodeIsTaken(input.upcCode, product.id)) {
      throw new UpcAlreadyExistsError();
    }
    Object.assign(product, {
      upcCode: input.upcCode,
      upcDescription: input.upcDescription || null,
      subCategoryCode: subCategory.code,
      subCategory,
      updatedDate: now,
      modifiedBy: user.username,
    });
    return toProductResponse(await this.repository.save(product));
  }

  private async findExisting(id: number): Promise<Product> {
    const product = await this.repository.findById(id);
    if (!product) {
      throw new NotFoundException(PRODUCT_NOT_FOUND_MESSAGE);
    }
    return product;
  }
}
