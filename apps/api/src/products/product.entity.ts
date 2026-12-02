import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { SubCategory } from '../categories/subcategory.entity';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn('identity', { generatedIdentity: 'ALWAYS' })
  id!: number;

  @Column({ name: 'upc_code', type: 'varchar', length: 12, unique: true })
  upcCode!: string;

  @Column({ name: 'upc_description', type: 'varchar', length: 255, nullable: true })
  upcDescription!: string | null;

  @Column({ name: 'subcategory_code', type: 'varchar', length: 30 })
  subCategoryCode!: string;

  @ManyToOne(() => SubCategory, (subCategory) => subCategory.products, { nullable: false })
  @JoinColumn({ name: 'subcategory_code' })
  subCategory!: Relation<SubCategory>;

  @Column({ name: 'source_id', type: 'integer', nullable: true })
  sourceId!: number | null;

  @Column({ name: 'date_added', type: 'timestamptz' })
  dateAdded!: Date;

  @Column({ name: 'updated_date', type: 'timestamptz' })
  updatedDate!: Date;

  @Column({ name: 'added_by', type: 'varchar', length: 100 })
  addedBy!: string;

  @Column({ name: 'modified_by', type: 'varchar', length: 100 })
  modifiedBy!: string;
}
