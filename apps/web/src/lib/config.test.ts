import { readWebConfig } from './config';

const validEnvironment = {
  API_INTERNAL_URL: 'http://api:3000',
  PUBLIC_ORIGIN: 'http://localhost',
};

describe('readWebConfig', () => {
  it('devuelve el origen de la API y el origen público', () => {
    expect(readWebConfig(validEnvironment)).toEqual({
      apiInternalUrl: 'http://api:3000',
      publicOrigin: 'http://localhost',
    });
  });

  it('normaliza las URL a su origen, sin barra final ni ruta', () => {
    const config = readWebConfig({ ...validEnvironment, PUBLIC_ORIGIN: 'http://localhost:8080/' });

    expect(config.publicOrigin).toBe('http://localhost:8080');
  });

  it('rechaza la configuración cuando falta API_INTERNAL_URL', () => {
    expect(() => readWebConfig({ PUBLIC_ORIGIN: 'http://localhost' })).toThrow(/API_INTERNAL_URL/);
  });

  it('rechaza un PUBLIC_ORIGIN que no es una URL absoluta', () => {
    expect(() => readWebConfig({ ...validEnvironment, PUBLIC_ORIGIN: 'localhost' })).toThrow(
      /PUBLIC_ORIGIN/,
    );
  });
});
