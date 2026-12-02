import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export const OFFICIAL_CSV_PATH = resolve(__dirname, '../../../../data/productos.csv');

export function readOfficialCsv(): string {
  return readFileSync(OFFICIAL_CSV_PATH, 'utf8');
}
