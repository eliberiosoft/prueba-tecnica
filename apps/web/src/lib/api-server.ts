import { redirect } from 'next/navigation';
import { getWebConfig } from './config';
import { HTTP_STATUS } from './http';
import { ROUTES } from './paths';
import { readSessionToken } from './server-session';
import type { Category, ProductPage, ProductResponse, Subcategory } from './types';

export const PRODUCTS_PAGE_SIZE = 20;

const UNEXPECTED_API_ERROR = 'La API respondió con un error inesperado';
const MISSING_PRODUCT_STATUSES: readonly number[] = [HTTP_STATUS.badRequest, HTTP_STATUS.notFound];

async function apiGet(path: string): Promise<Response> {
  const token = await readSessionToken();
  if (!token) {
    redirect(ROUTES.login);
  }
  const response = await fetch(`${getWebConfig().apiInternalUrl}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  if (response.status === HTTP_STATUS.unauthorized) {
    redirect(ROUTES.sessionExpired);
  }
  return response;
}

async function readJson<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw new Error(`${UNEXPECTED_API_ERROR} (${response.status})`);
  }
  return (await response.json()) as T;
}

export async function getProductsPage(page: number): Promise<ProductPage> {
  const query = new URLSearchParams({ page: String(page), pageSize: String(PRODUCTS_PAGE_SIZE) });
  return readJson<ProductPage>(await apiGet(`/products?${query}`));
}

export async function findProduct(id: string): Promise<ProductResponse | null> {
  const response = await apiGet(`/products/${encodeURIComponent(id)}`);
  if (MISSING_PRODUCT_STATUSES.includes(response.status)) {
    return null;
  }
  return readJson<ProductResponse>(response);
}

export async function getCategories(): Promise<Category[]> {
  return readJson<Category[]>(await apiGet('/categories'));
}

export async function getSubcategories(categoryCode: string): Promise<Subcategory[]> {
  return readJson<Subcategory[]>(
    await apiGet(`/categories/${encodeURIComponent(categoryCode)}/subcategories`),
  );
}
