import { durationToSeconds } from './duration';

describe('durationToSeconds', () => {
  it.each([
    ['1h', 3600],
    ['30m', 1800],
    ['45s', 45],
    ['1d', 86400],
  ])('convierte %s en %i segundos', (duration, seconds) => {
    expect(durationToSeconds(duration)).toBe(seconds);
  });

  it('rechaza una duración sin unidad', () => {
    expect(() => durationToSeconds('3600')).toThrow(/formato/);
  });
});
