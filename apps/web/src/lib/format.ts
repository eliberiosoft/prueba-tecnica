const UTC_SUFFIX = ' UTC';

export function formatUtcDate(isoDate: string): string {
  return isoDate.replace('T', ' ').replace(/Z$/, UTC_SUFFIX);
}
