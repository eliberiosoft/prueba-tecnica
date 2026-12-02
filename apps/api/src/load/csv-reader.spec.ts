import { OFFICIAL_CSV_EXPECTED, parseOfficialCsv } from '../../test/fixtures/official-csv.fixture';
import { parseCsv } from './csv-reader';
import { CSV_COLUMNS } from './rules/columns';

const HEADER = CSV_COLUMNS.join(',');

describe('parseCsv', () => {
  it('lee las 120 filas del CSV oficial sin el encabezado', () => {
    expect(parseOfficialCsv()).toHaveLength(OFFICIAL_CSV_EXPECTED.totals.importRows);
  });

  it('conserva el texto crudo sin salto de línea y el número de línea del archivo', () => {
    const [row] = parseCsv(`${HEADER}\r\n7,Leche,778100434956,LAC,LAC-LEC,a,b,c,d\r\n`);

    expect(row).toEqual({
      lineNumber: 2,
      raw: '7,Leche,778100434956,LAC,LAC-LEC,a,b,c,d',
      fingerprint: expect.stringMatching(/^[0-9a-f]{64}$/) as string,
      fields: ['7', 'Leche', '778100434956', 'LAC', 'LAC-LEC', 'a', 'b', 'c', 'd'],
    });
  });

  it('conserva una fila con columnas de más en lugar de descartarla', () => {
    const rows = parseOfficialCsv();
    const extraColumns = rows.filter((row) => row.fields.length !== CSV_COLUMNS.length);

    expect(extraColumns).toHaveLength(1);
    expect(extraColumns[0].fields).toHaveLength(10);
  });

  it('respeta las comas dentro de un campo entre comillas', () => {
    const [row] = parseCsv(`${HEADER}\n9,"Galletas, Miel",310341316471,SNK,SNK-GAL,a,b,c,d\n`);

    expect(row.fields[1]).toBe('Galletas, Miel');
    expect(row.raw).toContain('"Galletas, Miel"');
  });

  it('no recorta los espacios de los campos, para poder detectarlos', () => {
    const [row] = parseCsv(`${HEADER}\n7,Pan, 863794026546 ,PAN,PAN-MOL,a,b,c,d\n`);

    expect(row.fields[2]).toBe(' 863794026546 ');
  });

  it('rechaza un archivo cuyo encabezado no es el esperado', () => {
    expect(() => parseCsv('Codigo,Nombre\n1,Leche\n')).toThrow(/encabezado del CSV/);
  });
});
