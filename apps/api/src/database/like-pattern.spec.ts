import { containsPattern } from './like-pattern';

describe('containsPattern', () => {
  it('busca el texto en cualquier posición', () => {
    expect(containsPattern('agua')).toBe('%agua%');
  });

  it.each([
    ['50%', '%50\\%%'],
    ['a_b', '%a\\_b%'],
    ['c:\\ruta', '%c:\\\\ruta%'],
  ])('escapa los comodines de %p para que se busquen literalmente', (text, pattern) => {
    expect(containsPattern(text)).toBe(pattern);
  });
});
