import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryColumn,
  type Relation,
} from 'typeorm';
import { Product } from '../products/product.entity';
import { Category } from './category.entity';

@Entity('subcategories')
export class SubCategory {
  @PrimaryColumn({ type: 'varchar', length: 30 })
  code!: string;

  @Column({ name: 'category_code', type: 'varchar', length: 20 })
  categoryCode!: string;

  @ManyToOne(() => Category, (category) => category.subCategories, { nullable: false })
  @JoinColumn({ name: 'category_code' })
  category!: Relation<Category>;

  @OneToMany(() => Product, (product) => product.subCategory)
  products!: Relation<Product[]>;
}
