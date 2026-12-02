import type { DataSource } from 'typeorm';
import { DATABASE_DOWN, HEALTHY, HealthService } from './health.service';

function serviceWithQuery(query: () => Promise<unknown>): HealthService {
  return new HealthService({ query } as unknown as DataSource);
}

describe('HealthService', () => {
  it('informa que todo está bien cuando la base responde', async () => {
    const service = serviceWithQuery(() => Promise.resolve([{ '?column?': 1 }]));

    await expect(service.check()).resolves.toEqual({ status: 'ok', database: 'ok' });
  });

  it('informa la base caída sin detalles técnicos cuando la consulta falla', async () => {
    const service = serviceWithQuery(() => Promise.reject(new Error('connect ECONNREFUSED')));

    await expect(service.check()).resolves.toEqual({ status: 'error', database: 'down' });
  });

  it('usa los informes constantes para que el controlador elija el código HTTP', async () => {
    await expect(serviceWithQuery(() => Promise.resolve([])).check()).resolves.toBe(HEALTHY);
    await expect(serviceWithQuery(() => Promise.reject(new Error())).check()).resolves.toBe(
      DATABASE_DOWN,
    );
  });
});
