import type { Role } from '../users/role.enum';
import type { CatalogCounts, StatusCounts } from './load-summary';
import type { ClassifiedRow } from './rules/classified-row';
import type { CatalogStructure } from './rules/catalog-structure';
import type { CandidateProduct } from './rules/row-evaluation';

export interface NewUser {
  username: string;
  passwordHash: string;
  role: Role;
}

export interface ImportRowRecord {
  row: ClassifiedRow;
  productId: number | null;
}

export interface LoadTransaction {
  findProcessedFingerprints(fingerprints: readonly string[]): Promise<Set<string>>;
  findExistingUpcCodes(upcCodes: readonly string[]): Promise<Set<string>>;
  insertMissingCategories(categories: CatalogStructure['categories']): Promise<number>;
  insertMissingSubCategories(subCategories: CatalogStructure['subCategories']): Promise<number>;
  insertProducts(products: readonly CandidateProduct[]): Promise<Map<string, number>>;
  insertImportRows(records: readonly ImportRowRecord[]): Promise<void>;
  findExistingUsernames(usernames: readonly string[]): Promise<Set<string>>;
  insertUsers(users: readonly NewUser[]): Promise<void>;
  countCatalog(): Promise<Omit<CatalogCounts, 'importRows'>>;
  countImportRowsByStatus(): Promise<StatusCounts>;
}

export abstract class LoadRepository {
  abstract inTransaction<T>(work: (transaction: LoadTransaction) => Promise<T>): Promise<T>;
}
