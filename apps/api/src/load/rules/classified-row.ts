import { ImportRowStatus } from '../import-row-status.enum';
import type { CandidateProduct } from './row-evaluation';

export interface ClassifiedRow {
  lineNumber: number;
  raw: string;
  fingerprint: string;
  sourceId: string | null;
  status: ImportRowStatus;
  reasons: string[];
  product: CandidateProduct | null;
}

export function productsOf(rows: readonly ClassifiedRow[]): CandidateProduct[] {
  return rows.flatMap((row) => (row.product ? [row.product] : []));
}
