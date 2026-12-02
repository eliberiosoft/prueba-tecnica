import { officialFieldsById } from '../official-csv.fixture';
import { categoryOfSubCategory, evaluateRow } from './row-rules';

function evaluateOfficial(sourceId: string): ReturnType<typeof evaluateRow> {
  return evaluateRow(officialFieldsById(sourceId));
}

describe('evaluateRow', () => {
  describe('fila correcta', () => {
    it('no tiene motivos y genera el producto con los valores del archivo', () => {
      const evaluation = evaluateOfficial('1');

      expect(evaluation).toMatchObject({ rejections: [], warnings: [], normalizations: [] });
      expect(evaluation.product).toEqual({
        sourceId: 1,
        upcDescription: 'Bebida Energizante Sin Azúcar 473ml Pack 6',
        upcCode: '795106933306',
        categoryCode: 'BEB',
        subCategoryCode: 'BEB-ENE',
        dateAdded: new Date('2025-11-26T17:03:38Z'),
        updatedDate: new Date('2025-11-30T17:03:38Z'),
        addedBy: 'dhernandez',
        modifiedBy: 'kmartinez',
      });
    });

    it('conserva el cero inicial de un UPC válido', () => {
      expect(evaluateOfficial('102').product?.upcCode).toBe('010433218194');
    });
  });

  describe('rechazos', () => {
    it.each([
      ['103', 'UPC de 11 dígitos', /UPC "10433218194" no tiene exactamente 12 dígitos/],
      ['104', 'UPC en notación científica', /UPC "4.24E\+11"/],
      ['105', 'UPC con la letra O', /UPC "32871O122691"/],
      [
        '112',
        'subcategoría de otra categoría',
        /subcategoría LAC-LEC no pertenece a la categoría BEB/,
      ],
      ['113', 'categoría vacía', /categoría está vacía/],
      ['114', 'subcategoría vacía', /subcategoría está vacía/],
      ['115', 'fecha inexistente', /DateAdded "2026-02-30T10:00:00Z" no es una fecha existente/],
      ['116', 'fecha con otro formato', /DateAdded "15\/03\/2026 10:00" no tiene el formato/],
      ['118', 'columnas de más', /Tiene 10 columnas; se esperaban 9/],
    ])('Id %s: %s', (sourceId, _rule, reason) => {
      const evaluation = evaluateOfficial(sourceId);

      expect(evaluation.rejections).toEqual(
        expect.arrayContaining([expect.stringMatching(reason)]),
      );
      expect(evaluation.product).toBeNull();
    });

    it('rechaza un Id que no es un entero positivo', () => {
      const fields = [...officialFieldsById('1')];
      fields[0] = 'A-1';

      expect(evaluateRow(fields).rejections).toEqual(['El Id "A-1" no es un entero positivo']);
    });

    it('acumula todos los motivos de una fila con varios problemas', () => {
      const fields = [...officialFieldsById('1')];
      fields[2] = '123';
      fields[3] = '';

      expect(evaluateRow(fields).rejections).toHaveLength(2);
    });
  });

  describe('avisos', () => {
    it.each([
      ['106', 'dígito verificador incorrecto', /dígito verificador del UPC 600133890832/],
      ['111', 'descripción vacía', /descripción está vacía/],
      ['117', 'modificación anterior al alta', /modificación es anterior a la de alta/],
    ])('Id %s: %s, y aun así genera el producto', (sourceId, _rule, reason) => {
      const evaluation = evaluateOfficial(sourceId);

      expect(evaluation.rejections).toEqual([]);
      expect(evaluation.warnings).toEqual([expect.stringMatching(reason)]);
      expect(evaluation.product).not.toBeNull();
    });

    it('guarda la descripción vacía como nula', () => {
      expect(evaluateOfficial('111').product?.upcDescription).toBeNull();
    });
  });

  describe('normalización', () => {
    it('Id 107: quita los espacios alrededor del UPC', () => {
      const evaluation = evaluateOfficial('107');

      expect(evaluation.normalizations).toEqual(['Se quitaron espacios en: UpcCode']);
      expect(evaluation.product?.upcCode).toBe('863794026546');
    });

    it('Id 108: pasa los códigos en minúsculas a mayúsculas', () => {
      const evaluation = evaluateOfficial('108');

      expect(evaluation.normalizations).toEqual([
        'Se pasaron a mayúsculas: CategoryCode, SubCategoryCode',
      ]);
      expect(evaluation.product).toMatchObject({ categoryCode: 'LAC', subCategoryCode: 'LAC-YOG' });
    });
  });
});

describe('categoryOfSubCategory', () => {
  it('deduce la categoría del prefijo del código', () => {
    expect(categoryOfSubCategory('LAC-LEC')).toBe('LAC');
  });
});
