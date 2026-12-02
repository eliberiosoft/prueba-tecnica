import { hasUtcDateFormat, parseUtcDate } from '../../common/dates/utc-date';
import { EXPECTED_HEADER } from '../csv-reader';
import { normalizeFields } from './normalize';
import { Reasons } from './reasons';
import type { CandidateProduct, RowEvaluation } from './row-evaluation';
import { hasUpcFormat, hasValidCheckDigit } from './upc';

const POSITIVE_INTEGER_PATTERN = /^[1-9]\d*$/;
const SUBCATEGORY_SEPARATOR = '-';

interface RowValues {
  sourceId: string;
  description: string;
  upcCode: string;
  categoryCode: string;
  subCategoryCode: string;
  dateAdded: DateCheck;
  updatedDate: DateCheck;
  addedBy: string;
  modifiedBy: string;
}

interface DateCheck {
  date: Date | null;
  rejection: string | null;
}

export function evaluateRow(fields: readonly string[]): RowEvaluation {
  if (fields.length !== EXPECTED_HEADER.length) {
    return {
      rejections: [Reasons.wrongColumnCount(fields.length, EXPECTED_HEADER.length)],
      warnings: [],
      normalizations: [],
      product: null,
    };
  }
  const { fields: normalized, normalizations } = normalizeFields(fields);
  const values = toRowValues(normalized);
  const rejections = collectRejections(values);
  return {
    rejections,
    warnings: collectWarnings(values),
    normalizations,
    product: rejections.length === 0 ? toCandidateProduct(values) : null,
  };
}

export function categoryOfSubCategory(subCategoryCode: string): string {
  return subCategoryCode.split(SUBCATEGORY_SEPARATOR)[0];
}

function toRowValues(fields: readonly string[]): RowValues {
  const [sourceId, description, upcCode, categoryCode, subCategoryCode, added, updated] = fields;
  const [addedBy, modifiedBy] = fields.slice(EXPECTED_HEADER.indexOf('AddedBy'));
  return {
    sourceId,
    description,
    upcCode,
    categoryCode,
    subCategoryCode,
    dateAdded: checkDate('DateAdded', added),
    updatedDate: checkDate('UpdatedDate', updated),
    addedBy,
    modifiedBy,
  };
}

function collectRejections(values: RowValues): string[] {
  const { sourceId, upcCode, categoryCode, subCategoryCode } = values;
  return [
    ...(POSITIVE_INTEGER_PATTERN.test(sourceId) ? [] : [Reasons.invalidSourceId(sourceId)]),
    ...(categoryCode ? [] : [Reasons.emptyCategory()]),
    ...(subCategoryCode ? [] : [Reasons.emptySubCategory()]),
    ...(hasUpcFormat(upcCode) ? [] : [Reasons.invalidUpc(upcCode)]),
    ...[values.dateAdded.rejection, values.updatedDate.rejection].filter(
      (reason) => reason !== null,
    ),
    ...(belongsToCategory(subCategoryCode, categoryCode)
      ? []
      : [Reasons.subCategoryOutsideCategory(subCategoryCode, categoryCode)]),
  ];
}

function collectWarnings(values: RowValues): string[] {
  const { upcCode, description, dateAdded, updatedDate } = values;
  const updatedBeforeAdded =
    dateAdded.date !== null && updatedDate.date !== null && updatedDate.date < dateAdded.date;
  return [
    ...(hasUpcFormat(upcCode) && !hasValidCheckDigit(upcCode)
      ? [Reasons.invalidCheckDigit(upcCode)]
      : []),
    ...(description ? [] : [Reasons.emptyDescription()]),
    ...(updatedBeforeAdded ? [Reasons.updatedBeforeAdded()] : []),
  ];
}

function toCandidateProduct(values: RowValues): CandidateProduct | null {
  const { dateAdded, updatedDate } = values;
  if (!dateAdded.date || !updatedDate.date) {
    return null;
  }
  return {
    sourceId: Number(values.sourceId),
    upcDescription: values.description || null,
    upcCode: values.upcCode,
    categoryCode: values.categoryCode,
    subCategoryCode: values.subCategoryCode,
    dateAdded: dateAdded.date,
    updatedDate: updatedDate.date,
    addedBy: values.addedBy,
    modifiedBy: values.modifiedBy,
  };
}

function belongsToCategory(subCategoryCode: string, categoryCode: string): boolean {
  if (!subCategoryCode || !categoryCode) {
    return true;
  }
  return subCategoryCode.startsWith(`${categoryCode}${SUBCATEGORY_SEPARATOR}`);
}

function checkDate(column: string, value: string): DateCheck {
  if (!hasUtcDateFormat(value)) {
    return { date: null, rejection: Reasons.wrongDateFormat(column, value) };
  }
  const date = parseUtcDate(value);
  return date
    ? { date, rejection: null }
    : { date: null, rejection: Reasons.nonexistentDate(column, value) };
}
