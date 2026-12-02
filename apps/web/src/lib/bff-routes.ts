const ALLOWED_RESOURCES: readonly string[] = ['products', 'categories'];
const DOT_SEGMENTS: readonly string[] = ['.', '..'];

export function isAllowedBffPath(segments: readonly string[]): boolean {
  const [resource] = segments;
  return (
    resource !== undefined &&
    ALLOWED_RESOURCES.includes(resource) &&
    segments.every((segment) => segment.length > 0 && !DOT_SEGMENTS.includes(segment))
  );
}

export function buildApiUrl(
  apiBaseUrl: string,
  segments: readonly string[],
  search: string,
): string {
  const path = segments.map((segment) => encodeURIComponent(segment)).join('/');
  return `${apiBaseUrl}/${path}${search}`;
}
