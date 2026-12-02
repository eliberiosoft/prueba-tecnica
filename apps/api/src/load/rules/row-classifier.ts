import type { CsvRow } from '../csv-reader';
import { fingerprintRows } from '../fingerprint';
import { ImportRowStatus } from '../import-row-status.enum';
import type { ClassifiedRow } from './classified-row';
import {
  type EvaluatedRow,
  rejectExactCopies,
  rejectUpcsUsedEarlier,
  sourceIdOf,
  warnRepeatedSourceIds,
} from './file-rules';
import { SOURCE_ID_MAX_LENGTH } from './columns';
import { Reasons } from './reasons';
import type { RowEvaluation } from './row-evaluation';
import { evaluateRow } from './row-rules';

export function classifyFile(rows: readonly CsvRow[]): ClassifiedRow[] {
  const evaluated: EvaluatedRow[] = rows.map((row) => ({
    row,
    evaluation: evaluateRow(row.fields),
  }));
  rejectExactCopies(evaluated);
  rejectUpcsUsedEarlier(evaluated);
  warnRepeatedSourceIds(evaluated);
  const fingerprints = fingerprintRows(rows.map((row) => row.raw));
  return evaluated.map(({ row, evaluation }, index) => ({
    lineNumber: row.lineNumber,
    raw: row.raw,
    fingerprint: fingerprints[index],
    sourceId: sourceIdOf(row).slice(0, SOURCE_ID_MAX_LENGTH) || null,
    status: statusOf(evaluation),
    reasons: [...evaluation.rejections, ...evaluation.warnings, ...evaluation.normalizations],
    product: evaluation.product,
  }));
}

export function rejectUpcsInCatalog(
  rows: readonly ClassifiedRow[],
  catalogUpcCodes: ReadonlySet<string>,
): ClassifiedRow[] {
  return rows.map((row) =>
    row.product && catalogUpcCodes.has(row.product.upcCode)
      ? {
          ...row,
          status: ImportRowStatus.Rejected,
          reasons: [Reasons.upcInCatalog(row.product.upcCode), ...row.reasons],
          product: null,
        }
      : row,
  );
}

function statusOf(evaluation: RowEvaluation): ImportRowStatus {
  if (evaluation.rejections.length > 0) {
    return ImportRowStatus.Rejected;
  }
  if (evaluation.warnings.length > 0) {
    return ImportRowStatus.Warning;
  }
  return evaluation.normalizations.length > 0 ? ImportRowStatus.Normalized : ImportRowStatus.Loaded;
}
