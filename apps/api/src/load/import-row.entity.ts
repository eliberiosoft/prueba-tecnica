import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Product } from '../products/product.entity';
import { ImportRowStatus } from './import-row-status.enum';
import { SOURCE_ID_MAX_LENGTH } from './rules/columns';

@Entity('import_rows')
export class ImportRow {
  @PrimaryGeneratedColumn('identity', { generatedIdentity: 'ALWAYS' })
  id!: number;

  @Column({ type: 'char', length: 64, unique: true })
  fingerprint!: string;

  @Column({ name: 'line_number', type: 'integer' })
  lineNumber!: number;

  @Column({ type: 'text' })
  raw!: string;

  @Column({ name: 'source_id', type: 'varchar', length: SOURCE_ID_MAX_LENGTH, nullable: true })
  sourceId!: string | null;

  @Column({ type: 'varchar', length: 20 })
  status!: ImportRowStatus;

  @Column({ type: 'text', array: true, default: () => "'{}'" })
  reasons!: string[];

  @Column({ name: 'product_id', type: 'integer', nullable: true })
  productId!: number | null;

  @ManyToOne(() => Product, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'product_id' })
  product!: Relation<Product> | null;

  @CreateDateColumn({ name: 'processed_at', type: 'timestamptz' })
  processedAt!: Date;
}
