import { formatUtcDate } from './format';

describe('formatUtcDate', () => {
  it('muestra la fecha UTC de la API de forma legible', () => {
    expect(formatUtcDate('2026-06-13T17:33:12Z')).toBe('2026-06-13 17:33:12 UTC');
  });
});
