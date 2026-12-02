import { parseCsv } from '../csv-reader';
import { ImportRowStatus } from '../import-row-status.enum';
import { readOfficialCsv } from '../official-csv.fixture';
import { deriveCatalogStructure } from './catalog-structure';
import type { ClassifiedRow } from './classified-row';
import { classifyFile, rejectUpcsInCatalog } from './row-classifier';
import type { CandidateProduct } from './row-evaluation';

function classifyOfficial(): ClassifiedRow[] {
  return classifyFile(parseCsv(readOfficialCsv()));
}

function countByStatus(rows: readonly ClassifiedRow[]): Record<string, number> {
  return rows.reduce<Record<string, number>>(
    (counts, row) => ({ ...counts, [row.status]: (counts[row.status] ?? 0) + 1 }),
    {},
  );
}

function rowsWithSourceId(rows: readonly ClassifiedRow[], sourceId: string): ClassifiedRow[] {
  return rows.filter((row) => row.sourceId === sourceId);
}

function productsOf(rows: readonly ClassifiedRow[]): CandidateProduct[] {
  return rows.flatMap((row) => (row.product ? [row.product] : []));
}

describe('classifyFile con el CSV oficial', () => {
  const rows = classifyOfficial();

  it('clasifica las 120 filas: 102 cargadas, 2 normalizadas, 5 con aviso y 11 rechazadas', () => {
    expect(rows).toHaveLength(120);
    expect(countByStatus(rows)).toEqual({
      [ImportRowStatus.Loaded]: 102,
      [ImportRowStatus.Normalized]: 2,
      [ImportRowStatus.Warning]: 5,
      [ImportRowStatus.Rejected]: 11,
    });
  });

  it('genera 109 productos con UPC únicos', () => {
    const products = productsOf(rows);

    expect(products).toHaveLength(109);
    expect(new Set(products.map((product) => product.upcCode)).size).toBe(109);
  });

  it('deduce 5 categorías y 17 subcategorías por el prefijo', () => {
    const structure = deriveCatalogStructure(productsOf(rows));

    expect(structure.categoryCodes).toEqual(['BEB', 'LAC', 'LIM', 'PAN', 'SNK']);
    expect(structure.subCategories).toHaveLength(17);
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
    const reversed = classifyFile(parseCsv(readOfficialCsv()).reverse());

    expect(deriveCatalogStructure(productsOf(reversed))).toEqual(
      deriveCatalogStructure(productsOf(rows)),
    );
    expect(countByStatus(reversed)[ImportRowStatus.Rejected]).toBe(11);
  });
});

describe('rejectUpcsInCatalog', () => {
  it('rechaza una fila nueva cuyo UPC ya existe en el catálogo', () => {
    const [row] = classifyOfficial();

    const [checked] = rejectUpcsInCatalog([row], new Set(['795106933306']));

    expect(checked.status).toBe(ImportRowStatus.Rejected);
    expect(checked.reasons[0]).toBe('El UPC 795106933306 ya existe en el catálogo');
    expect(checked.product).toBeNull();
  });

  it('deja intacta una fila cuyo UPC no está en el catálogo', () => {
    const [row] = classifyOfficial();

    expect(rejectUpcsInCatalog([row], new Set(['000000000000']))).toEqual([row]);
  });
});
