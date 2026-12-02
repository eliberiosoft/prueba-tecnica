import type { NewUser } from '../../src/users/user-seeder.service';
import type { ImportRowStatus } from '../../src/load/import-row-status.enum';
import { type CatalogCounts, countByStatus, type StatusCounts } from '../../src/load/load-summary';
import {
  type ImportRowRecord,
  LoadRepository,
  type LoadTransaction,
} from '../../src/load/load.repository';
import type { CatalogStructure } from '../../src/load/rules/catalog-structure';
import type { CandidateProduct } from '../../src/load/rules/row-evaluation';

export interface StoredProduct extends Omit<CandidateProduct, 'categoryCode' | 'sourceId'> {
  id: number;
  sourceId: number | null;
}

interface StoredImportRow {
  fingerprint: string;
  status: ImportRowStatus;
  reasons: string[];
  productId: number | null;
}

interface InMemoryLoadState {
  categories: Set<string>;
  subCategories: Map<string, string>;
  products: Map<number, StoredProduct>;
  importRows: StoredImportRow[];
  users: Map<string, NewUser>;
  nextProductId: number;
}

export class InMemoryLoadRepository extends LoadRepository {
  state: InMemoryLoadState = {
    categories: new Set(),
    subCategories: new Map(),
    products: new Map(),
    importRows: [],
    users: new Map(),
    nextProductId: 1,
  };

  failImportRows = false;

  async inTransaction<T>(work: (transaction: LoadTransaction) => Promise<T>): Promise<T> {
    const draft = structuredClone(this.state);
    const result = await work(new InMemoryLoadTransaction(draft, this.failImportRows));
    this.state = draft;
    return result;
  }

  deleteProductByUpc(upcCode: string): void {
    const product = this.findProductByUpc(upcCode);
    if (!product) {
      throw new Error(`No existe el producto con UPC ${upcCode}`);
    }
    this.state.products.delete(product.id);
    for (const row of this.state.importRows) {
      if (row.productId === product.id) {
        row.productId = null;
      }
    }
  }

  addProductCreatedByAdmin(product: Omit<StoredProduct, 'id'>): void {
    const id = this.state.nextProductId++;
    this.state.products.set(id, { id, ...product });
  }

  findProductByUpc(upcCode: string): StoredProduct | undefined {
    return [...this.state.products.values()].find((product) => product.upcCode === upcCode);
  }
}

class InMemoryLoadTransaction implements LoadTransaction {
  constructor(
    private readonly state: InMemoryLoadState,
    private readonly failImportRows: boolean,
  ) {}

  findProcessedFingerprints(fingerprints: readonly string[]): Promise<Set<string>> {
    const processed = new Set(this.state.importRows.map((row) => row.fingerprint));
    return Promise.resolve(
      new Set(fingerprints.filter((fingerprint) => processed.has(fingerprint))),
    );
  }

  findExistingUpcCodes(upcCodes: readonly string[]): Promise<Set<string>> {
    const existing = new Set([...this.state.products.values()].map((product) => product.upcCode));
    return Promise.resolve(new Set(upcCodes.filter((code) => existing.has(code))));
  }

  insertMissingCategories(categories: CatalogStructure['categories']): Promise<number> {
    const missing = categories.filter(({ code }) => !this.state.categories.has(code));
    missing.forEach(({ code }) => this.state.categories.add(code));
    return Promise.resolve(missing.length);
  }

  insertMissingSubCategories(subCategories: CatalogStructure['subCategories']): Promise<number> {
    const missing = subCategories.filter((sub) => !this.state.subCategories.has(sub.code));
    missing.forEach((sub) => this.state.subCategories.set(sub.code, sub.categoryCode));
    return Promise.resolve(missing.length);
  }

  insertProducts(products: readonly CandidateProduct[]): Promise<Map<string, number>> {
    const ids = new Map<string, number>();
    for (const { categoryCode: _category, ...product } of products) {
      const id = this.state.nextProductId++;
      this.state.products.set(id, { id, ...product });
      ids.set(product.upcCode, id);
    }
    return Promise.resolve(ids);
  }

  insertImportRows(records: readonly ImportRowRecord[]): Promise<void> {
    if (this.failImportRows) {
      return Promise.reject(new Error('Fallo simulado al guardar las filas de origen'));
    }
    for (const { row, productId } of records) {
      const { fingerprint, status, reasons } = row;
      this.state.importRows.push({ fingerprint, status, reasons, productId });
    }
    return Promise.resolve();
  }

  findExistingUsernames(usernames: readonly string[]): Promise<Set<string>> {
    return Promise.resolve(new Set(usernames.filter((name) => this.state.users.has(name))));
  }

  insertUsers(users: readonly NewUser[]): Promise<void> {
    users.forEach((user) => this.state.users.set(user.username, user));
    return Promise.resolve();
  }

  countCatalog(): Promise<Omit<CatalogCounts, 'importRows'>> {
    return Promise.resolve({
      categories: this.state.categories.size,
      subCategories: this.state.subCategories.size,
      products: this.state.products.size,
    });
  }

  countImportRowsByStatus(): Promise<StatusCounts> {
    return Promise.resolve(countByStatus(this.state.importRows));
  }
}
