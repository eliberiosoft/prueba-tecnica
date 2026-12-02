import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseCsv } from './csv-reader';

export const OFFICIAL_CSV_PATH = resolve(__dirname, '../../../../data/productos.csv');

export function readOfficialCsv(): string {
  return readFileSync(OFFICIAL_CSV_PATH, 'utf8');
}

export function officialFieldsById(sourceId: string, occurrence = 1): string[] {
  const matches = parseCsv(readOfficialCsv()).filter((row) => row.fields[0]?.trim() === sourceId);
  const row = matches[occurrence - 1];
  if (!row) {
    throw new Error(`El CSV oficial no tiene la aparición ${occurrence} del Id ${sourceId}`);
  }
  return row.fields;
}
