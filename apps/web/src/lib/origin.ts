import { WRITE_METHODS } from './http';

export function isOriginAllowed(
  method: string,
  origin: string | null,
  publicOrigin: string,
): boolean {
  if (!WRITE_METHODS.includes(method.toUpperCase())) {
    return true;
  }
  return origin === publicOrigin;
}
