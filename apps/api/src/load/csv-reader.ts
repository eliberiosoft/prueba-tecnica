import { parse } from 'csv-parse/sync';
import { fingerprintRows } from './fingerprint';
import { CSV_COLUMNS } from './rules/columns';

export interface CsvRow {
  lineNumber: number;
  raw: string;
  fingerprint: string;
  fields: string[];
}

interface ParsedRecord {
  record: string[];
  raw: string;
  info: { lines: number };
}

const TRAILING_LINE_BREAK = /[\r\n]+$/;

export function parseCsv(content: string): CsvRow[] {
  const records: unknown[] = parse(content, {
    raw: true,
    info: true,
    relax_column_count: true,
    bom: true,
    skip_empty_lines: true,
  });
  const [header, ...rows] = records.map(toParsedRecord);
  assertExpectedHeader(header?.record ?? []);
  const raws = rows.map(({ raw }) => raw.replace(TRAILING_LINE_BREAK, ''));
  const fingerprints = fingerprintRows(raws);
  return rows.map(({ record, info }, index) => ({
    lineNumber: info.lines,
    raw: raws[index],
    fingerprint: fingerprints[index],
    fields: record,
  }));
}

function toParsedRecord(value: unknown): ParsedRecord {
  if (!isParsedRecord(value)) {
    throw new Error('El lector CSV devolvió un registro con un formato inesperado');
  }
  return value;
}

function isParsedRecord(value: unknown): value is ParsedRecord {
  return (
    typeof value === 'object' &&
    value !== null &&
    'record' in value &&
    Array.isArray(value.record) &&
    value.record.every((field) => typeof field === 'string') &&
    'raw' in value &&
    typeof value.raw === 'string' &&
    'info' in value &&
    typeof value.info === 'object' &&
    value.info !== null &&
    'lines' in value.info &&
    typeof value.info.lines === 'number'
  );
}

function assertExpectedHeader(header: string[]): void {
  const matches =
    header.length === CSV_COLUMNS.length &&
    CSV_COLUMNS.every((column, index) => header[index]?.trim() === column);
  if (!matches) {
    throw new Error(`El encabezado del CSV debe ser: ${CSV_COLUMNS.join(',')}`);
  }
}
