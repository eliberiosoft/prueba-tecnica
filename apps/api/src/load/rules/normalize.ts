import { EXPECTED_HEADER } from '../csv-reader';
import { Reasons } from './reasons';

const CODE_COLUMNS = new Set<string>(['CategoryCode', 'SubCategoryCode']);

export interface NormalizedFields {
  fields: string[];
  normalizations: string[];
}

export function normalizeFields(fields: readonly string[]): NormalizedFields {
  const trimmedColumns: string[] = [];
  const uppercasedColumns: string[] = [];
  const normalized = fields.map((value, index) => {
    const column = EXPECTED_HEADER[index];
    const trimmed = value.trim();
    if (trimmed !== value) {
      trimmedColumns.push(column);
    }
    if (!CODE_COLUMNS.has(column)) {
      return trimmed;
    }
    const uppercased = trimmed.toUpperCase();
    if (uppercased !== trimmed) {
      uppercasedColumns.push(column);
    }
    return uppercased;
  });
  return {
    fields: normalized,
    normalizations: [
      ...(trimmedColumns.length > 0 ? [Reasons.trimmedSpaces(trimmedColumns)] : []),
      ...(uppercasedColumns.length > 0 ? [Reasons.uppercasedCodes(uppercasedColumns)] : []),
    ],
  };
}
