import { HTTP_STATUS } from './http';
import { ROUTES } from './paths';
import type {
  ApiError,
  Credentials,
  ProductInput,
  ProductResponse,
  SessionUser,
  Subcategory,
} from './types';

export type BffResult<T> = { ok: true; data: T } | { ok: false; status: number; error: ApiError };

interface BffRequestOptions {
  method?: string;
  body?: unknown;
  redirectOnUnauthorized?: boolean;
}

const BFF_PREFIX = '/bff';
const UNEXPECTED_ERROR: ApiError = { message: 'Ocurrió un error inesperado. Intente de nuevo.' };

async function readError(response: Response): Promise<ApiError> {
  try {
    const body = (await response.json()) as Partial<ApiError>;
    return typeof body.message === 'string' ? (body as ApiError) : UNEXPECTED_ERROR;
  } catch {
    return UNEXPECTED_ERROR;
  }
}

async function bffRequest<T>(
  path: string,
  { method = 'GET', body, redirectOnUnauthorized = true }: BffRequestOptions = {},
): Promise<BffResult<T>> {
  let response: Response;
  try {
    response = await fetch(`${BFF_PREFIX}${path}`, {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    return { ok: false, status: 0, error: UNEXPECTED_ERROR };
  }
  if (response.status === HTTP_STATUS.unauthorized && redirectOnUnauthorized) {
    window.location.assign(ROUTES.sessionExpiredNotice);
  }
  if (!response.ok) {
    return { ok: false, status: response.status, error: await readError(response) };
  }
  const data = response.status === HTTP_STATUS.noContent ? undefined : await response.json();
  return { ok: true, data: data as T };
}

export function login(credentials: Credentials): Promise<BffResult<SessionUser>> {
  return bffRequest('/auth/login', {
    method: 'POST',
    body: credentials,
    redirectOnUnauthorized: false,
  });
}

export function logout(): Promise<BffResult<void>> {
  return bffRequest('/auth/logout', { method: 'POST', redirectOnUnauthorized: false });
}

export function fetchSubcategories(categoryCode: string): Promise<BffResult<Subcategory[]>> {
  return bffRequest(`/categories/${encodeURIComponent(categoryCode)}/subcategories`);
}

export function createProduct(input: ProductInput): Promise<BffResult<ProductResponse>> {
  return bffRequest('/products', { method: 'POST', body: input });
}

export function updateProduct(
  id: number,
  input: ProductInput,
): Promise<BffResult<ProductResponse>> {
  return bffRequest(`/products/${id}`, { method: 'PUT', body: input });
}

export function deleteProduct(id: number): Promise<BffResult<void>> {
  return bffRequest(`/products/${id}`, { method: 'DELETE' });
}
