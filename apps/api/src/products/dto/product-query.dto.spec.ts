import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { ProductQueryDto } from './product-query.dto';

function parse(query: Record<string, string>): { dto: ProductQueryDto; errors: string[] } {
  const dto = plainToInstance(ProductQueryDto, query);
  const errors = validateSync(dto).flatMap((error) => Object.values(error.constraints ?? {}));
  return { dto, errors };
}

describe('ProductQueryDto', () => {
  it('usa la página 1 y 20 productos por página por defecto', () => {
    expect(parse({}).dto).toMatchObject({ page: 1, pageSize: 20 });
  });

  it('convierte los valores de la query a números', () => {
    expect(parse({ page: '3', pageSize: '50' }).dto).toMatchObject({ page: 3, pageSize: 50 });
  });

  it.each([
    [{ page: '0' }, /page debe ser mayor o igual a 1/],
    [{ pageSize: '101' }, /pageSize no puede ser mayor que 100/],
    [{ page: 'dos' }, /page debe ser un número entero/],
  ])('rechaza %p', (query, message) => {
    expect(parse(query).errors).toEqual(expect.arrayContaining([expect.stringMatching(message)]));
  });
});
