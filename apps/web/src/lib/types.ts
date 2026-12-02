import type { Role } from './session';

export interface ProductResponse {
  id: number;
  upcCode: string;
  upcDescription: string | null;
  categoryCode: string;
  subCategoryCode: string;
  sourceId: number | null;
  dateAdded: string;
  updatedDate: string;
  addedBy: string;
  modifiedBy: string;
}

export interface ProductPage {
  items: ProductResponse[];
  page: number;
  pageSize: number;
  total: number;
}

export interface ProductInput {
  upcCode: string;
  upcDescription: string;
  categoryCode: string;
  subCategoryCode: string;
}

export type ProductField = keyof ProductInput;

export type FieldErrors = Partial<Record<ProductField, string>>;

export interface Category {
  code: string;
  name: string;
}

export interface Subcategory {
  code: string;
  categoryCode: string;
}

export interface ApiFieldError {
  field: string;
  message: string;
}

export interface ApiError {
  message: string;
  errors?: ApiFieldError[];
}

export interface SessionUser {
  username: string;
  role: Role;
}

export interface Credentials {
  username: string;
  password: string;
}
