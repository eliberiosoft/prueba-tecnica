import { Column, Entity, OneToMany, PrimaryColumn, type Relation } from 'typeorm';
import { SubCategory } from './subcategory.entity';

@Entity('categories')
export class Category {
  @PrimaryColumn({ type: 'varchar', length: 20 })
  code!: string;

  @Column({ type: 'varchar', length: 100 })
  name!: string;

  @OneToMany(() => SubCategory, (subCategory) => subCategory.category)
  subCategories!: Relation<SubCategory[]>;
}
