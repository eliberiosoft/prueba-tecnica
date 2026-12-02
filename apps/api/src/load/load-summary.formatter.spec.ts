import { ImportRowStatus } from './import-row-status.enum';
import type { LoadSummary } from './load-summary';
import { formatLoadSummary } from './load-summary.formatter';

const firstRun: LoadSummary = {
  totals: { categories: 5, subCategories: 17, products: 109, importRows: 120 },
  inserted: { categories: 5, subCategories: 17, products: 109, importRows: 120 },
  totalsByStatus: {
    [ImportRowStatus.Loaded]: 102,
    [ImportRowStatus.Normalized]: 2,
    [ImportRowStatus.Warning]: 5,
    [ImportRowStatus.Rejected]: 11,
  },
  rejectedRows: [{ lineNumber: 17, sourceId: '2', reasons: ['Copia exacta de la línea 3'] }],
  warningRows: [{ lineNumber: 59, sourceId: '50', reasons: ['Aviso A', 'Aviso B'] }],
};

describe('formatLoadSummary', () => {
  it('muestra totales, nuevos, estados y el detalle de rechazos y avisos', () => {
    expect(formatLoadSummary(firstRun)).toBe(
      [
        'Carga finalizada',
        '  Categorías:       5 (nuevas: 5)',
        '  Subcategorías:   17 (nuevas: 17)',
        '  Productos:      109 (nuevos: 109)',
        '  Filas leídas:   120 (nuevas: 120)',
        '    cargadas 102 · normalizadas 2 · con aviso 5 · rechazadas 11',
        '  Rechazadas:',
        '    línea 17   Id 2     Copia exacta de la línea 3',
        '  Con aviso:',
        '    línea 59   Id 50    Aviso A; Aviso B',
        '',
      ].join('\n'),
    );
  });

  it('omite las secciones de detalle cuando no hay filas nuevas', () => {
    const output = formatLoadSummary({ ...firstRun, rejectedRows: [], warningRows: [] });

    expect(output).not.toContain('Rechazadas:');
    expect(output).not.toContain('Con aviso:');
  });
});
