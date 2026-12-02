import { formatUtcDate, hasUtcDateFormat, parseUtcDate } from './utc-date';

describe('fechas UTC', () => {
  it('formatea en YYYY-MM-DDTHH:mm:ssZ sin milisegundos', () => {
    expect(formatUtcDate(new Date('2026-01-15T14:30:00.789Z'))).toBe('2026-01-15T14:30:00Z');
  });

  it('interpreta una fecha UTC válida', () => {
    expect(parseUtcDate('2026-01-15T14:30:00Z')?.toISOString()).toBe('2026-01-15T14:30:00.000Z');
  });

  it('acepta el 29 de febrero de un año bisiesto', () => {
    expect(parseUtcDate('2024-02-29T00:00:00Z')).not.toBeNull();
  });

  it('rechaza una fecha con el formato correcto que no existe', () => {
    expect(hasUtcDateFormat('2026-02-30T10:00:00Z')).toBe(true);
    expect(parseUtcDate('2026-02-30T10:00:00Z')).toBeNull();
  });

  it.each(['15/03/2026 10:00', '2026-01-15T14:30:00.000Z', '2026-01-15T14:30:00-06:00', ''])(
    'rechaza el formato %p',
    (text) => {
      expect(parseUtcDate(text)).toBeNull();
    },
  );
});
