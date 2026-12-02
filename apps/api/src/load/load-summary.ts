import { ImportRowStatus } from './import-row-status.enum';
import type { ClassifiedRow } from './rules/classified-row';

export interface CatalogCounts {
  categories: number;
  subCategories: number;
  products: number;
  importRows: number;
}

export type StatusCounts = Record<ImportRowStatus, number>;

export interface RowNote {
  lineNumber: number;
  sourceId: string | null;
  reasons: string[];
}

export interface LoadSummary {
  totals: CatalogCounts;
  inserted: CatalogCounts;
  totalsByStatus: StatusCounts;
  rejectedRows: RowNote[];
  warningRows: RowNote[];
}

export function emptyStatusCounts(): StatusCounts {
  return {
    [ImportRowStatus.Loaded]: 0,
    [ImportRowStatus.Normalized]: 0,
    [ImportRowStatus.Warning]: 0,
    [ImportRowStatus.Rejected]: 0,
  };
}

export function sumStatusCounts(counts: StatusCounts): number {
  return Object.values(counts).reduce((total, count) => total + count, 0);
}

export function notesWithStatus(
  rows: readonly ClassifiedRow[],
  status: ImportRowStatus,
): RowNote[] {
  return rows
    .filter((row) => row.status === status)
    .map(({ lineNumber, sourceId, reasons }) => ({ lineNumber, sourceId, reasons }));
}
