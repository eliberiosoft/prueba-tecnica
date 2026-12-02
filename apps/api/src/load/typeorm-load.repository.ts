import { Injectable } from '@nestjs/common';
import { DataSource, type EntityManager, In, type InsertResult } from 'typeorm';
import type { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity';
import { Category } from '../categories/category.entity';
import { SubCategory } from '../categories/subcategory.entity';
import { Product } from '../products/product.entity';
import type { NewUser } from '../users/user-seeder.service';
import { User } from '../users/user.entity';
import { ImportRowStatus } from './import-row-status.enum';
import { ImportRow } from './import-row.entity';
import { type CatalogCounts, emptyStatusCounts, type StatusCounts } from './load-summary';
import { type ImportRowRecord, LoadRepository, type LoadTransaction } from './load.repository';
import type { CatalogStructure } from './rules/catalog-structure';
import type { CandidateProduct } from './rules/row-evaluation';

const PRIMARY_KEY_COLUMN = 'code';

@Injectable()
export class TypeOrmLoadRepository extends LoadRepository {
  constructor(private readonly dataSource: DataSource) {
    super();
  }

  inTransaction<T>(work: (transaction: LoadTransaction) => Promise<T>): Promise<T> {
    return this.dataSource.transaction((manager) => work(new TypeOrmLoadTransaction(manager)));
  }
}

class TypeOrmLoadTransaction implements LoadTransaction {
  constructor(private readonly manager: EntityManager) {}

  async findProcessedFingerprints(fingerprints: readonly string[]): Promise<Set<string>> {
    if (fingerprints.length === 0) {
      return new Set();
    }
    const rows = await this.manager.find(ImportRow, {
      select: { fingerprint: true },
      where: { fingerprint: In([...fingerprints]) },
    });
    return new Set(rows.map((row) => row.fingerprint));
  }

  async findExistingUpcCodes(upcCodes: readonly string[]): Promise<Set<string>> {
    if (upcCodes.length === 0) {
      return new Set();
    }
    const products = await this.manager.find(Product, {
      select: { upcCode: true },
      where: { upcCode: In([...upcCodes]) },
    });
    return new Set(products.map((product) => product.upcCode));
  }

  insertMissingCategories(categories: CatalogStructure['categories']): Promise<number> {
    return this.insertIgnoringExisting(Category, categories);
  }

  insertMissingSubCategories(subCategories: CatalogStructure['subCategories']): Promise<number> {
    return this.insertIgnoringExisting(SubCategory, subCategories);
  }

  async insertProducts(products: readonly CandidateProduct[]): Promise<Map<string, number>> {
    if (products.length === 0) {
      return new Map();
    }
    const values = products.map(({ categoryCode: _category, ...product }) => product);
    const result = await this.manager.insert(Product, values);
    return new Map(
      products.map((product, index) => [product.upcCode, Number(result.identifiers[index].id)]),
    );
  }

  async insertImportRows(records: readonly ImportRowRecord[]): Promise<void> {
    if (records.length === 0) {
      return;
    }
    await this.manager.insert(
      ImportRow,
      records.map(({ row, productId }) => ({
        fingerprint: row.fingerprint,
        lineNumber: row.lineNumber,
        raw: row.raw,
        sourceId: row.sourceId,
        status: row.status,
        reasons: row.reasons,
        productId,
      })),
    );
  }

  async findExistingUsernames(usernames: readonly string[]): Promise<Set<string>> {
    const users = await this.manager.find(User, {
      select: { username: true },
      where: { username: In([...usernames]) },
    });
    return new Set(users.map((user) => user.username));
  }

  async insertUsers(users: readonly NewUser[]): Promise<void> {
    if (users.length > 0) {
      await this.manager.insert(User, [...users]);
    }
  }

  async countCatalog(): Promise<Omit<CatalogCounts, 'importRows'>> {
    return {
      categories: await this.manager.count(Category),
      subCategories: await this.manager.count(SubCategory),
      products: await this.manager.count(Product),
    };
  }

  async countImportRowsByStatus(): Promise<StatusCounts> {
    const rows = await this.manager
      .createQueryBuilder(ImportRow, 'row')
      .select('row.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('row.status')
      .getRawMany<{ status: string; count: string }>();
    const counts = emptyStatusCounts();
    for (const { status, count } of rows) {
      if (isImportRowStatus(status)) {
        counts[status] = Number(count);
      }
    }
    return counts;
  }

  private async insertIgnoringExisting<T extends { code: string }>(
    target: new () => T,
    values: QueryDeepPartialEntity<T>[],
  ): Promise<number> {
    if (values.length === 0) {
      return 0;
    }
    const result = await this.manager
      .createQueryBuilder()
      .insert()
      .into(target)
      .values(values)
      .orIgnore()
      .returning(PRIMARY_KEY_COLUMN)
      .execute();
    return insertedRowCount(result);
  }
}

function insertedRowCount(result: InsertResult): number {
  const raw: unknown = result.raw;
  return Array.isArray(raw) ? raw.length : 0;
}

function isImportRowStatus(value: string): value is ImportRowStatus {
  return Object.values<string>(ImportRowStatus).includes(value);
}
