import { DEFAULT_PAGE_SIZE, NO_FILTERS, type ProductListQuery } from './product-list-query';
import { visibleLoadError, visibleSubcategories } from './subcategory-filter';
import type { Subcategory } from './types';

const LAC: Subcategory[] = [{ code: 'LAC-LEC', categoryCode: 'LAC' }];
const BEB: Subcategory[] = [{ code: 'BEB-ENE', categoryCode: 'BEB' }];
const serverQuery = (categoryCode: string): ProductListQuery => ({
  ...NO_FILTERS,
  categoryCode,
  page: 1,
  pageSize: DEFAULT_PAGE_SIZE,
});

describe('visibleSubcategories', () => {
  it('sin categoría no hay subcategorías que elegir', () => {
    expect(visibleSubcategories('', null, serverQuery(''), [])).toEqual([]);
  });

  it('usa las subcategorías cargadas para la categoría elegida', () => {
    const loaded = { categoryCode: 'LAC', items: LAC };

    expect(visibleSubcategories('LAC', loaded, serverQuery('BEB'), BEB)).toEqual(LAC);
  });

  it('usa las del servidor cuando ya corresponden a la categoría elegida', () => {
    expect(visibleSubcategories('LAC', null, serverQuery('LAC'), LAC)).toEqual(LAC);
  });

  it('está cargando (null) mientras ninguna fuente tiene la categoría elegida', () => {
    expect(visibleSubcategories('LAC', null, serverQuery('BEB'), BEB)).toBeNull();
  });
});

describe('visibleLoadError', () => {
  it('muestra el error mientras no hay opciones', () => {
    expect(visibleLoadError(null, 'Ocurrió un error inesperado')).toBe(
      'Ocurrió un error inesperado',
    );
  });

  it('oculta el error cuando el servidor ya trajo las subcategorías de la categoría elegida', () => {
    const options = visibleSubcategories('LAC', null, serverQuery('LAC'), LAC);

    expect(visibleLoadError(options, 'Ocurrió un error inesperado')).toBeNull();
  });

  it('no hay error si la carga no falló', () => {
    expect(visibleLoadError(null, null)).toBeNull();
  });
});
