import { hasUpcFormat, hasValidCheckDigit } from './upc';

describe('UPC', () => {
  it('acepta exactamente 12 dígitos, incluido un cero inicial', () => {
    expect(hasUpcFormat('795106933306')).toBe(true);
    expect(hasUpcFormat('010433218194')).toBe(true);
  });

  it.each(['10433218194', '4.24E+11', '32871O122691', ' 863794026546 ', ''])(
    'rechaza %p',
    (code) => {
      expect(hasUpcFormat(code)).toBe(false);
    },
  );

  it('valida el dígito verificador', () => {
    expect(hasValidCheckDigit('795106933306')).toBe(true);
    expect(hasValidCheckDigit('010433218194')).toBe(true);
    expect(hasValidCheckDigit('600133890832')).toBe(false);
  });
});
