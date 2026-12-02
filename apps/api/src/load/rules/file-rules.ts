import type { CsvRow } from '../csv-reader';
import { Reasons } from './reasons';
import type { RowEvaluation } from './row-evaluation';

export interface EvaluatedRow {
  row: CsvRow;
  evaluation: RowEvaluation;
}

export function rejectExactCopies(rows: readonly EvaluatedRow[]): void {
  const firstLineByRaw = new Map<string, number>();
  for (const { row, evaluation } of rows) {
    const firstLine = firstLineByRaw.get(row.raw);
    if (firstLine === undefined) {
      firstLineByRaw.set(row.raw, row.lineNumber);
    } else {
      reject(evaluation, Reasons.exactCopy(firstLine));
    }
  }
}

export function rejectUpcsUsedEarlier(rows: readonly EvaluatedRow[]): void {
  const firstLineByUpc = new Map<string, number>();
  for (const { row, evaluation } of rows) {
    const upcCode = evaluation.product?.upcCode;
    if (upcCode === undefined) {
      continue;
    }
    const firstLine = firstLineByUpc.get(upcCode);
    if (firstLine === undefined) {
      firstLineByUpc.set(upcCode, row.lineNumber);
    } else {
      reject(evaluation, Reasons.duplicateUpcInFile(upcCode, firstLine));
    }
  }
}

export function warnRepeatedSourceIds(rows: readonly EvaluatedRow[]): void {
  const rowsBySourceId = groupBy(rows, ({ row }) => sourceIdOf(row));
  for (const [sourceId, group] of rowsBySourceId) {
    const distinctContents = new Set(group.map(({ row }) => row.raw));
    if (!sourceId || distinctContents.size < 2) {
      continue;
    }
    for (const { row, evaluation } of group) {
      const otherLines = group
        .filter((other) => other.row.raw !== row.raw)
        .map((other) => other.row.lineNumber);
      evaluation.warnings.push(Reasons.repeatedSourceId(sourceId, otherLines));
    }
  }
}

export function sourceIdOf(row: CsvRow): string {
  return row.fields[0]?.trim() ?? '';
}

function reject(evaluation: RowEvaluation, reason: string): void {
  evaluation.rejections.push(reason);
  evaluation.product = null;
}

function groupBy<T>(items: readonly T[], keyOf: (item: T) => string): Map<string, T[]> {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const key = keyOf(item);
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  return groups;
}
