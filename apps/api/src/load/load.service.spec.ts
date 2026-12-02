import { InMemoryLoadRepository } from '../../test/fixtures/in-memory-load.repository.fixture';
import { OFFICIAL_CSV_EXPECTED, readOfficialCsv } from '../../test/fixtures/official-csv.fixture';
import type { PasswordHasher } from '../users/password-hasher.service';
import { Role } from '../users/role.enum';
import { UserSeeder } from '../users/user-seeder.service';
import { ImportRowStatus } from './import-row-status.enum';
import { LoadService } from './load.service';

const NEW_VALID_ROW =
  '121,Agua Saborizada 600ml,123456789012,BEB,BEB-AGU,2026-04-01T10:00:00Z,2026-04-02T10:00:00Z,jlopez,jlopez';

class FakePasswordHasher implements Pick<PasswordHasher, 'hash' | 'verify'> {
  hashedPasswords: string[] = [];

  hash(plainPassword: string): Promise<string> {
    this.hashedPasswords.push(plainPassword);
    return Promise.resolve(`hash:${plainPassword}`);
  }

  verify(passwordHash: string, plainPassword: string): Promise<boolean> {
    return Promise.resolve(passwordHash === `hash:${plainPassword}`);
  }
}

describe('LoadService', () => {
  let repository: InMemoryLoadRepository;
  let hasher: FakePasswordHasher;
  let service: LoadService;

  beforeEach(() => {
    repository = new InMemoryLoadRepository();
    hasher = new FakePasswordHasher();
    service = new LoadService(repository, new UserSeeder(hasher));
  });

  describe('primera carga', () => {
    it('crea 5 categorías, 17 subcategorías, 109 productos y registra las 120 filas', async () => {
      const summary = await service.load(readOfficialCsv());

      expect(summary.totals).toEqual(OFFICIAL_CSV_EXPECTED.totals);
      expect(summary.inserted).toEqual(OFFICIAL_CSV_EXPECTED.totals);
    });

    it('informa 102 cargadas, 2 normalizadas, 5 con aviso y 11 rechazadas con su detalle', async () => {
      const summary = await service.load(readOfficialCsv());

      const { statusCounts } = OFFICIAL_CSV_EXPECTED;
      expect(summary.totalsByStatus).toEqual(statusCounts);
      expect(summary.rejectedRows).toHaveLength(statusCounts[ImportRowStatus.Rejected]);
      expect(summary.warningRows).toHaveLength(statusCounts[ImportRowStatus.Warning]);
      expect(summary.rejectedRows[0]).toEqual({
        lineNumber: expect.any(Number) as number,
        sourceId: expect.any(String) as string,
        reasons: [expect.any(String) as string],
      });
    });

    it('conserva la auditoría del archivo en los productos', async () => {
      await service.load(readOfficialCsv());

      expect(repository.findProductByUpc('795106933306')).toMatchObject({
        sourceId: 1,
        dateAdded: new Date('2025-11-26T17:03:38Z'),
        addedBy: 'dhernandez',
        modifiedBy: 'kmartinez',
      });
    });

    it('enlaza cada fila de origen con su producto y deja sin producto las rechazadas', async () => {
      await service.load(readOfficialCsv());

      const rows = repository.state.importRows;
      expect(rows.filter((row) => row.productId !== null)).toHaveLength(
        OFFICIAL_CSV_EXPECTED.totals.products,
      );
      expect(
        rows.filter((row) => row.status === ImportRowStatus.Rejected && row.productId),
      ).toEqual([]);
    });

    it('crea admin y manager con la contraseña hasheada', async () => {
      await service.load(readOfficialCsv());

      expect([...repository.state.users.values()]).toEqual([
        { username: 'admin@prueba.local', role: Role.Admin, passwordHash: 'hash:Admin123!' },
        { username: 'manager@prueba.local', role: Role.Manager, passwordHash: 'hash:Manager123!' },
      ]);
    });
  });

  describe('carga repetida', () => {
    it('no inserta nada ni lista filas, y mantiene los totales', async () => {
      await service.load(readOfficialCsv());

      const summary = await service.load(readOfficialCsv());

      expect(summary.inserted).toEqual({
        categories: 0,
        subCategories: 0,
        products: 0,
        importRows: 0,
      });
      expect(summary.totals).toEqual(OFFICIAL_CSV_EXPECTED.totals);
      expect(summary.rejectedRows).toEqual([]);
      expect(summary.warningRows).toEqual([]);
    });

    it('no vuelve a crear ni a hashear usuarios existentes', async () => {
      await service.load(readOfficialCsv());
      hasher.hashedPasswords = [];

      await service.load(readOfficialCsv());

      expect(hasher.hashedPasswords).toEqual([]);
      expect(repository.state.users.size).toBe(2);
    });

    it('no vuelve a crear un producto que el admin eliminó', async () => {
      await service.load(readOfficialCsv());
      repository.deleteProductByUpc('795106933306');

      const summary = await service.load(readOfficialCsv());

      expect(summary.totals.products).toBe(OFFICIAL_CSV_EXPECTED.totals.products - 1);
      expect(repository.findProductByUpc('795106933306')).toBeUndefined();
    });

    it('no pisa un producto que el admin editó', async () => {
      await service.load(readOfficialCsv());
      const edited = repository.findProductByUpc('795106933306');
      if (edited) {
        edited.upcDescription = 'Descripción editada por el admin';
      }

      await service.load(readOfficialCsv());

      expect(repository.findProductByUpc('795106933306')?.upcDescription).toBe(
        'Descripción editada por el admin',
      );
    });

    it('procesa solo las filas nuevas que se agregan al archivo', async () => {
      await service.load(readOfficialCsv());

      const summary = await service.load(`${readOfficialCsv()}${NEW_VALID_ROW}\n`);

      expect(summary.inserted).toMatchObject({ products: 1, importRows: 1 });
      const { products, importRows } = OFFICIAL_CSV_EXPECTED.totals;
      expect(summary.totals).toMatchObject({ products: products + 1, importRows: importRows + 1 });
    });

    it('rechaza una fila nueva cuyo UPC ya creó un admin en el catálogo', async () => {
      await service.load(readOfficialCsv());
      repository.addProductCreatedByAdmin({
        upcCode: '123456789012',
        upcDescription: 'Creado desde la pantalla',
        subCategoryCode: 'BEB-AGU',
        sourceId: null,
        dateAdded: new Date('2026-05-01T10:00:00Z'),
        updatedDate: new Date('2026-05-01T10:00:00Z'),
        addedBy: 'admin@prueba.local',
        modifiedBy: 'admin@prueba.local',
      });

      const summary = await service.load(`${readOfficialCsv()}${NEW_VALID_ROW}\n`);

      expect(summary.inserted.products).toBe(0);
      expect(summary.rejectedRows).toEqual([
        {
          lineNumber: 122,
          sourceId: '121',
          reasons: ['El UPC 123456789012 ya existe en el catálogo'],
        },
      ]);
    });
  });

  it('no guarda nada si la carga falla a mitad de la transacción', async () => {
    repository.failImportRows = true;

    await expect(service.load(readOfficialCsv())).rejects.toThrow('Fallo simulado');

    expect(repository.state.products.size).toBe(0);
    expect(repository.state.categories.size).toBe(0);
    expect(repository.state.users.size).toBe(0);
  });
});
