export class ProductResponseDto {
  id!: number;
  upcCode!: string;
  upcDescription!: string | null;
  categoryCode!: string;
  subCategoryCode!: string;
  sourceId!: number | null;
  dateAdded!: string;
  updatedDate!: string;
  addedBy!: string;
  modifiedBy!: string;
}
