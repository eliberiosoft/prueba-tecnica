import {
  applyFilters,
  changePageSize,
  DEFAULT_PAGE_SIZE,
  hasActiveFilters,
  NO_FILTERS,
  parsePageSize,
  parseProductListQuery,
  productApiSearchParams,
  productListHref,
  SEARCH_MAX_LENGTH,
  withoutUnknownCategory,
  type ProductListQuery,
} from './product-list-query';

const DEFAULT_QUERY: ProductListQuery = { ...NO_FILTERS, page: 1, pageSize: DEFAULT_PAGE_SIZE };

describe('parseProductListQuery', () => {
  it('usa los valores por defecto sin parámetros', () => {
    expect(parseProductListQuery({})).toEqual(DEFAULT_QUERY);
  });

  it('normaliza la búsqueda y los códigos', () => {
    expect(
      parseProductListQuery({
        search: '  leche  ',
        categoryCode: ' beb ',
        subCategoryCode: 'beb-ene',
        page: '3',
        pageSize: '50',
      }),
    ).toEqual({
      search: 'leche',
      categoryCode: 'BEB',
      subCategoryCode: 'BEB-ENE',
      page: 3,
      pageSize: 50,
    });
  });

  it('recorta la búsqueda al máximo permitido', () => {
    const query = parseProductListQuery({ search: 'a'.repeat(SEARCH_MAX_LENGTH + 20) });
    expect(query.search).toHaveLength(SEARCH_MAX_LENGTH);
  });

  it('descarta la subcategoría sin categoría', () => {
    expect(parseProductListQuery({ subCategoryCode: 'BEB-ENE' }).subCategoryCode).toBe('');
  });

  it('toma el primer valor si la query se repite', () => {
    expect(parseProductListQuery({ search: ['uno', 'dos'] }).search).toBe('uno');
  });
});

describe('parsePageSize', () => {
  it.each(['10', '20', '50'])('acepta %p', (value) => {
    expect(parsePageSize(value)).toBe(Number(value));
  });

  it.each([undefined, '', '15', '100', 'abc', '1e1', ' 10'])(
    'usa el valor por defecto con %p',
    (value) => {
      expect(parsePageSize(value)).toBe(DEFAULT_PAGE_SIZE);
    },
  );
});

describe('hasActiveFilters', () => {
  it('es falso sin filtros', () => {
    expect(hasActiveFilters(NO_FILTERS)).toBe(false);
  });

  it('es verdadero con cualquier filtro', () => {
    expect(hasActiveFilters({ ...NO_FILTERS, search: 'x' })).toBe(true);
  });
});

describe('applyFilters', () => {
  const current: ProductListQuery = {
    search: 'leche',
    categoryCode: 'BEB',
    subCategoryCode: 'BEB-ENE',
    page: 4,
    pageSize: 50,
  };

  it('vuelve a la primera página y conserva el tamaño', () => {
    expect(applyFilters(current, { search: ' agua ' })).toEqual({
      ...current,
      search: 'agua',
      page: 1,
    });
  });

  it('limpia la subcategoría al cambiar la categoría', () => {
    expect(applyFilters(current, { categoryCode: 'lac' })).toMatchObject({
      categoryCode: 'LAC',
      subCategoryCode: '',
    });
  });

  it('conserva la subcategoría si la categoría no cambia', () => {
    expect(applyFilters(current, { search: '' }).subCategoryCode).toBe('BEB-ENE');
  });

  it('limpia todos los filtros', () => {
    expect(applyFilters(current, NO_FILTERS)).toEqual({ ...NO_FILTERS, page: 1, pageSize: 50 });
  });
});

describe('changePageSize', () => {
  it('cambia el tamaño y vuelve a la primera página', () => {
    expect(changePageSize({ ...DEFAULT_QUERY, page: 3 }, 10)).toEqual({
      ...DEFAULT_QUERY,
      pageSize: 10,
    });
  });
});

describe('productListHref', () => {
  it('omite los valores por defecto', () => {
    expect(productListHref(DEFAULT_QUERY)).toBe('/products');
  });

  it('incluye filtros, página y tamaño', () => {
    expect(
      productListHref({
        search: 'agua mineral',
        categoryCode: 'BEB',
        subCategoryCode: '',
        page: 2,
        pageSize: 10,
      }),
    ).toBe('/products?search=agua+mineral&categoryCode=BEB&page=2&pageSize=10');
  });
});

describe('productApiSearchParams', () => {
  it('envía siempre la página y el tamaño', () => {
    expect(productApiSearchParams(DEFAULT_QUERY).toString()).toBe('page=1&pageSize=20');
  });

  it('agrega solo los filtros con valor', () => {
    expect(
      productApiSearchParams({
        ...DEFAULT_QUERY,
        search: '7501',
        categoryCode: 'BEB',
        subCategoryCode: 'BEB-ENE',
      }).toString(),
    ).toBe('page=1&pageSize=20&search=7501&categoryCode=BEB&subCategoryCode=BEB-ENE');
  });
});

describe('withoutUnknownCategory', () => {
  const KNOWN = ['BEB', 'LAC'];

  it('quita la categoría y la subcategoría que no existen, conservando el resto', () => {
    const query = {
      ...DEFAULT_QUERY,
      search: 'agua',
      categoryCode: 'XYZ',
      subCategoryCode: 'XYZ-A',
      pageSize: 50 as const,
    };

    expect(withoutUnknownCategory(query, KNOWN)).toEqual({
      ...query,
      categoryCode: '',
      subCategoryCode: '',
    });
  });

  it('no cambia nada si la categoría existe', () => {
    expect(withoutUnknownCategory({ ...DEFAULT_QUERY, categoryCode: 'BEB' }, KNOWN)).toBeNull();
  });

  it('no cambia nada si no hay categoría', () => {
    expect(withoutUnknownCategory(DEFAULT_QUERY, KNOWN)).toBeNull();
  });
});
