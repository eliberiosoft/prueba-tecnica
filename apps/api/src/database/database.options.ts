import type { DataSourceOptions } from 'typeorm';
import { Category } from '../categories/category.entity';
import { SubCategory } from '../categories/subcategory.entity';
import { ImportRow } from '../load/import-row.entity';
import { Product } from '../products/product.entity';
import { User } from '../users/user.entity';
import { InitialSchema1796100000000 } from './migrations/1796100000000-InitialSchema';

export function buildDatabaseOptions(databaseUrl: string): DataSourceOptions {
  return {
    type: 'postgres',
    url: databaseUrl,
    entities: [Category, SubCategory, Product, ImportRow, User],
    migrations: [InitialSchema1796100000000],
    synchronize: false,
  };
}
