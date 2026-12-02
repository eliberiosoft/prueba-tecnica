import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './product.entity';

export interface ProductSlice {
  products: Product[];
  total: number;
}

@Injectable()
export class ProductsRepository {
  constructor(@InjectRepository(Product) private readonly products: Repository<Product>) {}

  async findPage(page: number, pageSize: number): Promise<ProductSlice> {
    const [products, total] = await this.products.findAndCount({
      relations: { subCategory: true },
      order: { updatedDate: 'DESC', id: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });
    return { products, total };
  }

  findById(id: number): Promise<Product | null> {
    return this.products.findOne({ where: { id }, relations: { subCategory: true } });
  }
}
