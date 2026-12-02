export const Reasons = {
  wrongColumnCount: (found: number, expected: number) =>
    `Tiene ${found} columnas; se esperaban ${expected}`,
  invalidSourceId: (value: string) => `El Id "${value}" no es un entero positivo`,
  emptyCategory: () => 'La categoría está vacía',
  emptySubCategory: () => 'La subcategoría está vacía',
  invalidUpc: (value: string) => `El UPC "${value}" no tiene exactamente 12 dígitos`,
  wrongDateFormat: (column: string, value: string) =>
    `${column} "${value}" no tiene el formato YYYY-MM-DDTHH:mm:ssZ`,
  nonexistentDate: (column: string, value: string) =>
    `${column} "${value}" no es una fecha existente`,
  subCategoryOutsideCategory: (subCategory: string, category: string) =>
    `La subcategoría ${subCategory} no pertenece a la categoría ${category}`,
  invalidCheckDigit: (value: string) => `El dígito verificador del UPC ${value} es incorrecto`,
  emptyDescription: () => 'La descripción está vacía',
  updatedBeforeAdded: () => 'La fecha de modificación es anterior a la de alta',
  exactCopy: (firstLine: number) => `Copia exacta de la línea ${firstLine}`,
  duplicateUpcInFile: (upcCode: string, firstLine: number) =>
    `El UPC ${upcCode} ya lo usa la línea ${firstLine}`,
  upcInCatalog: (upcCode: string) => `El UPC ${upcCode} ya existe en el catálogo`,
  repeatedSourceId: (sourceId: string, otherLines: number[]) =>
    `El Id ${sourceId} se repite con otro contenido en la línea ${otherLines.join(', ')}`,
  trimmedSpaces: (columns: string[]) => `Se quitaron espacios en: ${columns.join(', ')}`,
  uppercasedCodes: (columns: string[]) => `Se pasaron a mayúsculas: ${columns.join(', ')}`,
} as const;
