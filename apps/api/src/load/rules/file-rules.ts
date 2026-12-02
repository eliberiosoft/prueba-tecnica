import type { CsvRow } from '../csv-reader';
import { Reasons } from './reasons';
import type { RowEvaluation } from './row-evaluation';

export interface EvaluatedRow {
  row: CsvRow;
  evaluation: RowEvaluation;
}

export function rejectExactCopies(rows: readonly EvaluatedRow[]): void {
  rejectRepeats(
    rows,
    ({ row }) => row.raw,
    (_raw, firstLine) => Reasons.exactCopy(firstLine),
  );
}

export function rejectUpcsUsedEarlier(rows: readonly EvaluatedRow[]): void {
  rejectRepeats(rows, ({ evaluation }) => evaluation.product?.upcCode, Reasons.duplicateUpcInFile);
}

export function warnRepeatedSourceIds(rows: readonly EvaluatedRow[]): void {
  const rowsBySourceId = Map.groupBy(rows, ({ row }) => sourceIdOf(row));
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

function rejectRepeats(
  rows: readonly EvaluatedRow[],
  keyOf: (row: EvaluatedRow) => string | undefined,
  reasonOf: (key: string, firstLine: number) => string,
): void {
  const firstLineByKey = new Map<string, number>();
  for (const evaluated of rows) {
    const key = keyOf(evaluated);
    if (key === undefined) {
      continue;
    }
    const firstLine = firstLineByKey.get(key);
    if (firstLine === undefined) {
      firstLineByKey.set(key, evaluated.row.lineNumber);
    } else {
      evaluated.evaluation.rejections.push(reasonOf(key, firstLine));
      evaluated.evaluation.product = null;
    }
  }
}
