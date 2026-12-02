import { Injectable } from '@nestjs/common';
import { PasswordHasher } from '../users/password-hasher.service';
import { SEED_USERS } from '../users/seed-users';
import { parseCsv } from './csv-reader';
import { ImportRowStatus } from './import-row-status.enum';
import {
  type CatalogCounts,
  type LoadSummary,
  notesWithStatus,
  sumStatusCounts,
} from './load-summary';
import { LoadRepository, type LoadTransaction } from './load.repository';
import { deriveCatalogStructure } from './rules/catalog-structure';
import { type ClassifiedRow, productsOf } from './rules/classified-row';
import { classifyFile, rejectUpcsInCatalog } from './rules/row-classifier';

@Injectable()
export class LoadService {
  constructor(
    private readonly repository: LoadRepository,
    private readonly hasher: PasswordHasher,
  ) {}

  async load(csvContent: string): Promise<LoadSummary> {
    const classified = classifyFile(parseCsv(csvContent));
    return this.repository.inTransaction(async (transaction) => {
      const newRows = await this.checkNewRows(transaction, classified);
      const inserted = await this.insertNewRows(transaction, newRows);
      await this.seedMissingUsers(transaction);
      const totalsByStatus = await transaction.countImportRowsByStatus();
      return {
        totals: {
          ...(await transaction.countCatalog()),
          importRows: sumStatusCounts(totalsByStatus),
        },
        inserted,
        totalsByStatus,
        rejectedRows: notesWithStatus(newRows, ImportRowStatus.Rejected),
        warningRows: notesWithStatus(newRows, ImportRowStatus.Warning),
      };
    });
  }

  private async checkNewRows(
    transaction: LoadTransaction,
    classified: readonly ClassifiedRow[],
  ): Promise<ClassifiedRow[]> {
    const processed = await transaction.findProcessedFingerprints(
      classified.map((row) => row.fingerprint),
    );
    const newRows = classified.filter((row) => !processed.has(row.fingerprint));
    const catalogUpcCodes = await transaction.findExistingUpcCodes(
      productsOf(newRows).map((product) => product.upcCode),
    );
    return rejectUpcsInCatalog(newRows, catalogUpcCodes);
  }

  private async insertNewRows(
    transaction: LoadTransaction,
    newRows: readonly ClassifiedRow[],
  ): Promise<CatalogCounts> {
    const products = productsOf(newRows);
    const structure = deriveCatalogStructure(products);
    const categories = await transaction.insertMissingCategories(structure.categories);
    const subCategories = await transaction.insertMissingSubCategories(structure.subCategories);
    const productIds = await transaction.insertProducts(products);
    await transaction.insertImportRows(
      newRows.map((row) => ({
        row,
        productId: row.product ? (productIds.get(row.product.upcCode) ?? null) : null,
      })),
    );
    return { categories, subCategories, products: products.length, importRows: newRows.length };
  }

  private async seedMissingUsers(transaction: LoadTransaction): Promise<void> {
    const existing = await transaction.findExistingUsernames(
      SEED_USERS.map((user) => user.username),
    );
    const missing = SEED_USERS.filter((user) => !existing.has(user.username));
    const newUsers = await Promise.all(
      missing.map(async ({ username, password, role }) => ({
        username,
        role,
        passwordHash: await this.hasher.hash(password),
      })),
    );
    await transaction.insertUsers(newUsers);
  }
}
