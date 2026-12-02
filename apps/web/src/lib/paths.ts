export const ROUTES = {
  login: '/login',
  sessionExpiredNotice: '/login?expirada=1',
  sessionExpired: '/bff/auth/session-expired',
  products: '/products',
  newProduct: '/products/new',
} as const;

export function productPath(id: number): string {
  return `${ROUTES.products}/${id}`;
}

export function editProductPath(id: number): string {
  return `${productPath(id)}/edit`;
}
