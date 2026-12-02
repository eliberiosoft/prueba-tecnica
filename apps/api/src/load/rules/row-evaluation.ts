export interface CandidateProduct {
  sourceId: number;
  upcDescription: string | null;
  upcCode: string;
  categoryCode: string;
  subCategoryCode: string;
  dateAdded: Date;
  updatedDate: Date;
  addedBy: string;
  modifiedBy: string;
}

export interface RowEvaluation {
  rejections: string[];
  warnings: string[];
  normalizations: string[];
  product: CandidateProduct | null;
}
