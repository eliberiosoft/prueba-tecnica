import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, QueryFailedError, Repository } from 'typeorm';
import { Product } from './product.entity';

export const UPC_TAKEN_MESSAGE = 'El código UPC ya existe';

const UNIQUE_VIOLATION = '23505';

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

  upcCodeIsTaken(upcCode: string, exceptProductId?: number): Promise<boolean> {
    return this.products.existsBy({
      upcCode,
      ...(exceptProductId === undefined ? {} : { id: Not(exceptProductId) }),
    });
  }

  async remove(product: Product): Promise<void> {
    await this.products.remove(product);
  }

  async save(product: Product): Promise<Product> {
    try {
      return await this.products.save(product);
    } catch (error: unknown) {
      throw isUniqueViolation(error) ? new ConflictException(UPC_TAKEN_MESSAGE) : error;
    }
  }
}

function isUniqueViolation(error: unknown): boolean {
  if (!(error instanceof QueryFailedError)) {
    return false;
  }
  const driverError: unknown = error.driverError;
  return (
    typeof driverError === 'object' &&
    driverError !== null &&
    'code' in driverError &&
    driverError.code === UNIQUE_VIOLATION
  );
}
