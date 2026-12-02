import { validateEnvironment } from './env.validation';

const validEnvironment = {
  DATABASE_URL: 'postgresql://prueba:prueba123@localhost:5432/productos_upc',
  JWT_SECRET: 'a'.repeat(64),
  JWT_EXPIRES_IN: '1h',
  PORT: '3000',
  CSV_PATH: '../../data/productos.csv',
};

describe('validateEnvironment', () => {
  it('acepta una configuración completa y convierte el puerto a número', () => {
    const environment = validateEnvironment(validEnvironment);

    expect(environment.PORT).toBe(3000);
    expect(environment.JWT_EXPIRES_IN).toBe('1h');
  });

  it('usa el puerto 3000 cuando PORT no está definido', () => {
    const { PORT: _port, ...withoutPort } = validEnvironment;

    expect(validateEnvironment(withoutPort).PORT).toBe(3000);
  });

  it('rechaza un JWT_SECRET de menos de 32 caracteres', () => {
    expect(() => validateEnvironment({ ...validEnvironment, JWT_SECRET: 'corto' })).toThrow(
      /JWT_SECRET debe tener al menos 32 caracteres/,
    );
  });

  it('rechaza la configuración cuando falta DATABASE_URL', () => {
    const { DATABASE_URL: _url, ...withoutDatabase } = validEnvironment;

    expect(() => validateEnvironment(withoutDatabase)).toThrow(/DATABASE_URL/);
  });

  it('rechaza una duración de token sin unidad', () => {
    expect(() => validateEnvironment({ ...validEnvironment, JWT_EXPIRES_IN: '3600' })).toThrow(
      /JWT_EXPIRES_IN/,
    );
  });
});
