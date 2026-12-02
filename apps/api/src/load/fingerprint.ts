import { createHash } from 'node:crypto';

const SEPARATOR = '\u0000';

export function fingerprintRows(raws: readonly string[]): string[] {
  const occurrences = new Map<string, number>();
  return raws.map((raw) => {
    const occurrence = (occurrences.get(raw) ?? 0) + 1;
    occurrences.set(raw, occurrence);
    return createHash('sha256').update(`${raw}${SEPARATOR}${occurrence}`).digest('hex');
  });
}
