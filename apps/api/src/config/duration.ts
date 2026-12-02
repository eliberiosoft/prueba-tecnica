const SECONDS_PER_UNIT: Record<string, number> = { s: 1, m: 60, h: 3600, d: 86400 };
const DURATION_PATTERN = /^(\d+)([smhd])$/;

export function durationToSeconds(duration: string): number {
  const match = DURATION_PATTERN.exec(duration);
  if (!match) {
    throw new Error(`La duración "${duration}" debe tener el formato 1h, 30m, 45s o 1d`);
  }
  const [, amount, unit] = match;
  return Number(amount) * SECONDS_PER_UNIT[unit];
}
