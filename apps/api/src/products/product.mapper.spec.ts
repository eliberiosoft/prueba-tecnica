import { buildProduct } from '../../test/fixtures/product.fixture';
import { toProductResponse } from './product.mapper';

describe('toProductResponse', () => {
  it('devuelve el DTO con la categoría de la subcategoría y fechas UTC sin milisegundos', () => {
    expect(toProductResponse(buildProduct())).toEqual({
      id: 1,
      upcCode: '795106933306',
      upcDescription: 'Bebida Energizante Sin Azúcar 473ml Pack 6',
      categoryCode: 'BEB',
      subCategoryCode: 'BEB-ENE',
      sourceId: 1,
      dateAdded: '2025-11-26T17:03:38Z',
      updatedDate: '2025-11-30T17:03:38Z',
      addedBy: 'dhernandez',
      modifiedBy: 'kmartinez',
    });
  });

  it('no expone la entidad ni sus relaciones', () => {
    expect(toProductResponse(buildProduct())).not.toHaveProperty('subCategory');
  });
});
