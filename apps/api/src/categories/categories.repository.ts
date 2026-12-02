import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './category.entity';
import { SubCategory } from './subcategory.entity';

@Injectable()
export class CategoriesRepository {
  constructor(
    @InjectRepository(Category) private readonly categories: Repository<Category>,
    @InjectRepository(SubCategory) private readonly subCategories: Repository<SubCategory>,
  ) {}

  findAllCategories(): Promise<Category[]> {
    return this.categories.find({ order: { code: 'ASC' } });
  }

  categoryExists(code: string): Promise<boolean> {
    return this.categories.existsBy({ code });
  }

  findSubCategory(code: string): Promise<SubCategory | null> {
    return this.subCategories.findOneBy({ code });
  }

  findSubCategoriesOf(categoryCode: string): Promise<SubCategory[]> {
    return this.subCategories.find({ where: { categoryCode }, order: { code: 'ASC' } });
  }
}
