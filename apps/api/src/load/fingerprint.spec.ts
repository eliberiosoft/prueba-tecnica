import { OFFICIAL_CSV_EXPECTED, parseOfficialCsv } from '../../test/fixtures/official-csv.fixture';
import { fingerprintRows } from './fingerprint';

const SHA256_HEX = /^[0-9a-f]{64}$/;

describe('fingerprintRows', () => {
  it('da huellas distintas a dos filas con el mismo texto crudo', () => {
    const [first, second] = fingerprintRows(['2,Leche', '2,Leche']);

    expect(first).toMatch(SHA256_HEX);
    expect(second).toMatch(SHA256_HEX);
    expect(first).not.toBe(second);
  });

  it('da la misma huella a la misma fila en ejecuciones distintas', () => {
    expect(fingerprintRows(['1,Agua'])).toEqual(fingerprintRows(['1,Agua']));
  });

  it('no depende de la posición de la fila en el archivo', () => {
    const [atStart] = fingerprintRows(['1,Agua', '2,Leche']);
    const [, atEnd] = fingerprintRows(['2,Leche', '1,Agua']);

    expect(atStart).toBe(atEnd);
  });

  it('una fila nueva al final no cambia las huellas de las anteriores', () => {
    const original = fingerprintRows(['1,Agua', '2,Leche']);
    const extended = fingerprintRows(['1,Agua', '2,Leche', '3,Pan']);

    expect(extended.slice(0, 2)).toEqual(original);
  });

  it('las 120 filas del CSV oficial tienen huellas únicas', () => {
    const fingerprints = parseOfficialCsv().map((row) => row.fingerprint);

    expect(new Set(fingerprints).size).toBe(OFFICIAL_CSV_EXPECTED.totals.importRows);
  });
});
