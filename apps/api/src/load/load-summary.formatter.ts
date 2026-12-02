import { ImportRowStatus } from './import-row-status.enum';
import type { LoadSummary, RowNote } from './load-summary';

const LABEL_WIDTH = 15;
const COUNT_WIDTH = 4;
const LINE_WIDTH = 4;
const SOURCE_ID_WIDTH = 5;
const MISSING_SOURCE_ID = '—';

export function formatLoadSummary(summary: LoadSummary): string {
  const { totals, inserted, totalsByStatus } = summary;
  const lines = [
    'Carga finalizada',
    countLine('Categorías', totals.categories, 'nuevas', inserted.categories),
    countLine('Subcategorías', totals.subCategories, 'nuevas', inserted.subCategories),
    countLine('Productos', totals.products, 'nuevos', inserted.products),
    countLine('Filas leídas', totals.importRows, 'nuevas', inserted.importRows),
    `    cargadas ${totalsByStatus[ImportRowStatus.Loaded]}` +
      ` · normalizadas ${totalsByStatus[ImportRowStatus.Normalized]}` +
      ` · con aviso ${totalsByStatus[ImportRowStatus.Warning]}` +
      ` · rechazadas ${totalsByStatus[ImportRowStatus.Rejected]}`,
    ...noteSection('Rechazadas', summary.rejectedRows),
    ...noteSection('Con aviso', summary.warningRows),
  ];
  return `${lines.join('\n')}\n`;
}

function countLine(label: string, total: number, newLabel: string, inserted: number): string {
  return `  ${`${label}:`.padEnd(LABEL_WIDTH)}${String(total).padStart(COUNT_WIDTH)} (${newLabel}: ${inserted})`;
}

function noteSection(title: string, notes: readonly RowNote[]): string[] {
  if (notes.length === 0) {
    return [];
  }
  return [`  ${title}:`, ...notes.map(noteLine)];
}

function noteLine({ lineNumber, sourceId, reasons }: RowNote): string {
  const line = String(lineNumber).padEnd(LINE_WIDTH);
  const id = (sourceId ?? MISSING_SOURCE_ID).padEnd(SOURCE_ID_WIDTH);
  return `    línea ${line} Id ${id} ${reasons.join('; ')}`;
}
