import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { ProductQueryDto, SEARCH_MAX_LENGTH } from './product-query.dto';

function parse(query: Record<string, string | string[]>): {
  dto: ProductQueryDto;
  errors: string[];
} {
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

  describe('filtros', () => {
    it('recorta el texto de búsqueda', () => {
      expect(parse({ search: '  agua  ' }).dto.search).toBe('agua');
    });

    it('normaliza la categoría y la subcategoría a mayúsculas sin espacios', () => {
      expect(parse({ categoryCode: ' beb ', subCategoryCode: 'beb-ene' }).dto).toMatchObject({
        categoryCode: 'BEB',
        subCategoryCode: 'BEB-ENE',
      });
    });

    it('trata los filtros vacíos como si no se enviaran', () => {
      const { dto, errors } = parse({ search: '   ', categoryCode: '', subCategoryCode: ' ' });

      expect(errors).toEqual([]);
      expect(dto).toMatchObject({
        search: undefined,
        categoryCode: undefined,
        subCategoryCode: undefined,
      });
    });

    it(`acepta una búsqueda de ${SEARCH_MAX_LENGTH} caracteres`, () => {
      expect(parse({ search: 'a'.repeat(SEARCH_MAX_LENGTH) }).errors).toEqual([]);
    });

    it(`rechaza una búsqueda de más de ${SEARCH_MAX_LENGTH} caracteres`, () => {
      expect(parse({ search: 'a'.repeat(SEARCH_MAX_LENGTH + 1) }).errors).toEqual([
        'search no puede superar 100 caracteres',
      ]);
    });

    it('rechaza una búsqueda repetida en la query', () => {
      expect(parse({ search: ['agua', 'leche'] }).errors).toEqual(
        expect.arrayContaining(['search debe ser texto']),
      );
    });
  });
});
