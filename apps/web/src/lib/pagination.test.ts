import { countPages, MAX_PAGE, pageRange, parsePage } from './pagination';

describe('parsePage', () => {
  it('lee un número de página válido', () => {
    expect(parsePage('3')).toBe(3);
  });

  it.each([undefined, '', 'abc', '-2', '0', '1.5'])('usa la primera página con %p', (value) => {
    expect(parsePage(value)).toBe(1);
  });

  it('toma el primer valor si la query se repite', () => {
    expect(parsePage(['4', '7'])).toBe(4);
  });

  it('limita una página enorme al máximo que acepta la API', () => {
    expect(parsePage('99999999999999999999')).toBe(MAX_PAGE);
    expect(parsePage(String(MAX_PAGE))).toBe(MAX_PAGE);
  });
});

describe('countPages', () => {
  it('redondea hacia arriba', () => {
    expect(countPages(109, 20)).toBe(6);
  });

  it('devuelve al menos una página sin productos', () => {
    expect(countPages(0, 20)).toBe(1);
  });
});

describe('pageRange', () => {
  it('calcula el rango de la primera página', () => {
    expect(pageRange(1, 20, 109)).toEqual({ first: 1, last: 20 });
  });

  it('recorta el rango en la última página', () => {
    expect(pageRange(6, 20, 109)).toEqual({ first: 101, last: 109 });
  });

  it('devuelve cero sin productos', () => {
    expect(pageRange(1, 20, 0)).toEqual({ first: 0, last: 0 });
  });
});
