import { QueryFailedError, type Repository } from 'typeorm';
import { buildProduct } from '../../test/fixtures/product.fixture';
import { UpcAlreadyExistsError } from './errors/upc-already-exists.error';
import type { Product } from './product.entity';
import { ProductsRepository } from './products.repository';

const UNIQUE_VIOLATION = '23505';
const FOREIGN_KEY_VIOLATION = '23503';

function failingSave(driverCode: string): QueryFailedError {
  return new QueryFailedError(
    'INSERT INTO products',
    [],
    Object.assign(new Error(), { code: driverCode }),
  );
}

function repositoryRejecting(error: Error): ProductsRepository {
  const typeorm = { save: () => Promise.reject(error) } as unknown as Repository<Product>;
  return new ProductsRepository(typeorm);
}

describe('ProductsRepository', () => {
  it('traduce la violación de unicidad del UPC a un error de dominio', async () => {
    await expect(
      repositoryRejecting(failingSave(UNIQUE_VIOLATION)).save(buildProduct()),
    ).rejects.toBeInstanceOf(UpcAlreadyExistsError);
  });

  it('deja pasar cualquier otro error de la base', async () => {
    const error = failingSave(FOREIGN_KEY_VIOLATION);

    await expect(repositoryRejecting(error).save(buildProduct())).rejects.toBe(error);
  });
});
