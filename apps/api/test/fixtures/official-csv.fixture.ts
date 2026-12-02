import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { type CsvRow, parseCsv } from '../../src/load/csv-reader';
import { ImportRowStatus } from '../../src/load/import-row-status.enum';
import type { CatalogCounts, StatusCounts } from '../../src/load/load-summary';
import { sourceIdOf } from '../../src/load/rules/file-rules';

const OFFICIAL_CSV_PATH = resolve(__dirname, '../../../../data/productos.csv');

export const OFFICIAL_CSV_EXPECTED: { totals: CatalogCounts; statusCounts: StatusCounts } = {
  totals: { categories: 5, subCategories: 17, products: 109, importRows: 120 },
  statusCounts: {
    [ImportRowStatus.Loaded]: 102,
    [ImportRowStatus.Normalized]: 2,
    [ImportRowStatus.Warning]: 5,
    [ImportRowStatus.Rejected]: 11,
  },
};

let officialContent: string | undefined;

export function readOfficialCsv(): string {
  officialContent ??= readFileSync(OFFICIAL_CSV_PATH, 'utf8');
  return officialContent;
}

export function parseOfficialCsv(): CsvRow[] {
  return parseCsv(readOfficialCsv());
}

export function officialFieldsById(sourceId: string, occurrence = 1): string[] {
  const row = parseOfficialCsv().filter((candidate) => sourceIdOf(candidate) === sourceId)[
    occurrence - 1
  ];
  if (!row) {
    throw new Error(`El CSV oficial no tiene la aparición ${occurrence} del Id ${sourceId}`);
  }
  return row.fields;
}
