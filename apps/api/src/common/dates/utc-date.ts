const UTC_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;
const SECONDS_PRECISION_LENGTH = 19;

export function formatUtcDate(date: Date): string {
  return `${date.toISOString().slice(0, SECONDS_PRECISION_LENGTH)}Z`;
}

export function hasUtcDateFormat(text: string): boolean {
  return UTC_DATE_PATTERN.test(text);
}

export function parseUtcDate(text: string): Date | null {
  if (!hasUtcDateFormat(text)) {
    return null;
  }
  const date = new Date(text);
  const isRealDate = !Number.isNaN(date.getTime()) && formatUtcDate(date) === text;
  return isRealDate ? date : null;
}
