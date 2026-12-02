import {
  OFFICIAL_CSV_EXPECTED,
  parseOfficialCsv,
} from '../../../test/fixtures/official-csv.fixture';
import { ImportRowStatus } from '../import-row-status.enum';
import { countByStatus } from '../load-summary';
import { deriveCatalogStructure } from './catalog-structure';
import { type ClassifiedRow, productsOf } from './classified-row';
import { classifyFile, rejectUpcsInCatalog } from './row-classifier';

function rowsWithSourceId(rows: readonly ClassifiedRow[], sourceId: string): ClassifiedRow[] {
  return rows.filter((row) => row.sourceId === sourceId);
}

const officialRows = classifyFile(parseOfficialCsv());
const { totals, statusCounts } = OFFICIAL_CSV_EXPECTED;

describe('classifyFile con el CSV oficial', () => {
  const rows = officialRows;

  it('clasifica las 120 filas: 102 cargadas, 2 normalizadas, 5 con aviso y 11 rechazadas', () => {
    expect(rows).toHaveLength(totals.importRows);
    expect(countByStatus(rows)).toEqual(statusCounts);
  });

  it('genera 109 productos con UPC únicos', () => {
    const products = productsOf(rows);

    expect(products).toHaveLength(totals.products);
    expect(new Set(products.map((product) => product.upcCode)).size).toBe(totals.products);
  });

  it('deduce 5 categorías y 17 subcategorías por el prefijo', () => {
    const structure = deriveCatalogStructure(productsOf(rows));

    expect(structure.categories.map((category) => category.code)).toEqual([
      'BEB',
      'LAC',
      'LIM',
      'PAN',
      'SNK',
    ]);
    expect(structure.categories[0]).toEqual({ code: 'BEB', name: 'BEB' });
    expect(structure.subCategories).toHaveLength(totals.subCategories);
    expect(structure.subCategories).toContainEqual({ code: 'LAC-LEC', categoryCode: 'LAC' });
  });

  it('Id 2: carga la primera copia y rechaza la segunda como copia exacta', () => {
    const [first, copy] = rowsWithSourceId(rows, '2');

    expect(first.status).toBe(ImportRowStatus.Loaded);
    expect(copy.status).toBe(ImportRowStatus.Rejected);
    expect(copy.reasons).toEqual([`Copia exacta de la línea ${first.lineNumber}`]);
  });

  it('Id 101: rechaza el UPC que ya usa la fila del Id 9', () => {
    const [rowNine] = rowsWithSourceId(rows, '9');
    const [rowHundredOne] = rowsWithSourceId(rows, '101');

    expect(rowNine.status).toBe(ImportRowStatus.Loaded);
    expect(rowHundredOne.status).toBe(ImportRowStatus.Rejected);
    expect(rowHundredOne.reasons).toEqual([
      `El UPC 731135748917 ya lo usa la línea ${rowNine.lineNumber}`,
    ]);
  });

  it('Id 50: carga las dos filas con aviso, cada una indicando la otra línea', () => {
    const [first, second] = rowsWithSourceId(rows, '50');

    expect([first.status, second.status]).toEqual([
      ImportRowStatus.Warning,
      ImportRowStatus.Warning,
    ]);
    expect(first.reasons).toEqual([
      `El Id 50 se repite con otro contenido en la línea ${second.lineNumber}`,
    ]);
    expect(second.product).not.toBeNull();
  });

  it.each(['107', '108'])('Id %s queda normalizada', (sourceId) => {
    expect(rowsWithSourceId(rows, sourceId)[0].status).toBe(ImportRowStatus.Normalized);
  });

  it('no depende del orden de las filas para las categorías y subcategorías', () => {
    const reversed = classifyFile(parseOfficialCsv().reverse());

    expect(deriveCatalogStructure(productsOf(reversed))).toEqual(
      deriveCatalogStructure(productsOf(rows)),
    );
    expect(countByStatus(reversed)).toEqual(statusCounts);
  });
});

describe('rejectUpcsInCatalog', () => {
  it('rechaza una fila nueva cuyo UPC ya existe en el catálogo', () => {
    const [row] = officialRows;

    const [checked] = rejectUpcsInCatalog([row], new Set(['795106933306']));

    expect(checked.status).toBe(ImportRowStatus.Rejected);
    expect(checked.reasons[0]).toBe('El UPC 795106933306 ya existe en el catálogo');
    expect(checked.product).toBeNull();
  });

  it('deja intacta una fila cuyo UPC no está en el catálogo', () => {
    const [row] = officialRows;

    expect(rejectUpcsInCatalog([row], new Set(['000000000000']))).toEqual([row]);
  });
});
